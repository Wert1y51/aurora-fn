using System;
using System.Diagnostics;
using System.IO;
using System.Net.Http;
using System.Net.Http.Headers;
using System.Reflection;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using System.Threading;
using System.Threading.Tasks;

namespace AuroraLauncher.Services;

public sealed record UpdateInfo(
    bool UpdateAvailable,
    string CurrentVersion,
    string LatestVersion,
    string DownloadUrl,
    string Sha256,
    string ReleaseNotes
);

public sealed record UpdateStatePayload(
    string State,
    string CurrentVersion,
    string LatestVersion,
    string ReleaseNotes,
    int Percent,
    long BytesDownloaded,
    long TotalBytes,
    string Message,
    string DownloadUrl
);

public sealed class AutoUpdateService : IDisposable
{
    private const string PrimaryManifestUrl = "https://github.com/Wert1y51/aurora-fn/releases/latest/download/version.json";
    private const string FallbackApiUrl = "https://api.github.com/repos/Wert1y51/aurora-fn/releases/latest";
    private const string ReleasesPageUrl = "https://github.com/Wert1y51/aurora-fn/releases/latest";
    private const long MinValidExeBytes = 200_000;

    private readonly string _updatesDir;
    private readonly HttpClient _http;
    private readonly SemaphoreSlim _downloadLock = new(1, 1);

    private string? _stagedFilePath;
    private UpdateInfo? _readyInfo;

    public static string CurrentVersion
    {
        get
        {
            Version? v = Assembly.GetExecutingAssembly().GetName().Version;
            if (v is null) return "1.1.0";
            return $"{v.Major}.{v.Minor}.{Math.Max(0, v.Build)}";
        }
    }

    public UpdateInfo? ReadyInfo => _readyInfo;
    public bool HasReadyUpdate => !string.IsNullOrWhiteSpace(_stagedFilePath) && File.Exists(_stagedFilePath) && _readyInfo is not null;

    public AutoUpdateService(string localAppDataDir)
    {
        _updatesDir = Path.Combine(localAppDataDir, "updates");
        _http = new HttpClient { Timeout = TimeSpan.FromMinutes(10) };
        _http.DefaultRequestHeaders.UserAgent.ParseAdd($"AuroraLauncher/{CurrentVersion}");
        _http.DefaultRequestHeaders.CacheControl = new CacheControlHeaderValue { NoCache = true };
    }

    public async Task<UpdateInfo> CheckForUpdateAsync(CancellationToken ct = default)
    {
        string current = CurrentVersion;
        UpdateInfo? info = await TryFetchManifestAsync(current, ct);
        info ??= await TryFetchGitHubReleaseApiAsync(current, ct);
        return info ?? new UpdateInfo(false, current, current, ReleasesPageUrl, string.Empty, string.Empty);
    }

    private async Task<UpdateInfo?> TryFetchManifestAsync(string current, CancellationToken ct)
    {
        try
        {
            using var reqCts = CancellationTokenSource.CreateLinkedTokenSource(ct);
            reqCts.CancelAfter(TimeSpan.FromSeconds(12));

            string url = $"{PrimaryManifestUrl}?t={DateTimeOffset.UtcNow.ToUnixTimeSeconds()}";
            using HttpResponseMessage resp = await _http.GetAsync(url, reqCts.Token);
            if (!resp.IsSuccessStatusCode) return null;

            string json = await resp.Content.ReadAsStringAsync(reqCts.Token);
            using JsonDocument doc = JsonDocument.Parse(json);
            JsonElement root = doc.RootElement;

            string latestRaw = root.TryGetProperty("version", out var vEl) && vEl.ValueKind == JsonValueKind.String
                ? vEl.GetString() ?? current
                : current;

            string downloadUrl = root.TryGetProperty("url", out var uEl) && uEl.ValueKind == JsonValueKind.String
                ? uEl.GetString() ?? ReleasesPageUrl
                : ReleasesPageUrl;

            string sha256 = root.TryGetProperty("sha256", out var sEl) && sEl.ValueKind == JsonValueKind.String
                ? (sEl.GetString() ?? string.Empty).Trim()
                : string.Empty;

            string notes = root.TryGetProperty("notes", out var nEl) && nEl.ValueKind == JsonValueKind.String
                ? (nEl.GetString() ?? string.Empty).Trim()
                : string.Empty;

            string latest = NormalizeVersion(latestRaw);
            bool available = IsNewerVersion(latest, current);
            return new UpdateInfo(available, current, latest, downloadUrl, sha256, notes);
        }
        catch
        {
            return null;
        }
    }

    private async Task<UpdateInfo?> TryFetchGitHubReleaseApiAsync(string current, CancellationToken ct)
    {
        try
        {
            using var reqCts = CancellationTokenSource.CreateLinkedTokenSource(ct);
            reqCts.CancelAfter(TimeSpan.FromSeconds(12));

            using HttpResponseMessage resp = await _http.GetAsync(FallbackApiUrl, reqCts.Token);
            if (!resp.IsSuccessStatusCode) return null;

            string json = await resp.Content.ReadAsStringAsync(reqCts.Token);
            using JsonDocument doc = JsonDocument.Parse(json);
            JsonElement root = doc.RootElement;

            string tag = root.TryGetProperty("tag_name", out var tagEl) ? tagEl.GetString() ?? current : current;
            string notes = root.TryGetProperty("body", out var bodyEl) ? (bodyEl.GetString() ?? string.Empty).Trim() : string.Empty;
            string downloadUrl = ReleasesPageUrl;

            if (root.TryGetProperty("assets", out var assetsEl) && assetsEl.ValueKind == JsonValueKind.Array)
            {
                foreach (var asset in assetsEl.EnumerateArray())
                {
                    string name = asset.TryGetProperty("name", out var nEl) ? nEl.GetString() ?? "" : "";
                    if (name.EndsWith(".exe", StringComparison.OrdinalIgnoreCase) &&
                        asset.TryGetProperty("browser_download_url", out var urlEl))
                    {
                        downloadUrl = urlEl.GetString() ?? ReleasesPageUrl;
                        break;
                    }
                }
            }

            string latest = NormalizeVersion(tag);
            bool available = IsNewerVersion(latest, current);
            return new UpdateInfo(available, current, latest, downloadUrl, string.Empty, notes);
        }
        catch
        {
            return null;
        }
    }

    public async Task<(bool Ok, string ErrorMessage)> DownloadUpdateAsync(
        UpdateInfo info,
        Action<UpdateStatePayload> progressCallback,
        CancellationToken ct = default)
    {
        if (!await _downloadLock.WaitAsync(0, ct))
        {
            return (false, "Загрузка уже выполняется.");
        }

        try
        {
            Directory.CreateDirectory(_updatesDir);
            string targetFile = Path.Combine(_updatesDir, $"AuroraLauncher_{info.LatestVersion}.exe");
            string tempFile = targetFile + ".part";
            if (File.Exists(tempFile)) File.Delete(tempFile);

            using HttpResponseMessage resp = await _http.GetAsync(info.DownloadUrl, HttpCompletionOption.ResponseHeadersRead, ct);
            resp.EnsureSuccessStatusCode();

            long totalBytes = resp.Content.Headers.ContentLength ?? -1;
            long downloaded = 0;
            int lastPercent = -1;

            await using (Stream src = await resp.Content.ReadAsStreamAsync(ct))
            await using (var dst = new FileStream(tempFile, FileMode.Create, FileAccess.Write, FileShare.None, 65536, true))
            {
                byte[] buffer = new byte[65536];
                int read;
                while ((read = await src.ReadAsync(buffer, ct)) > 0)
                {
                    await dst.WriteAsync(buffer.AsMemory(0, read), ct);
                    downloaded += read;
                    int pct = totalBytes > 0 ? (int)Math.Clamp(downloaded * 100 / totalBytes, 0, 100) : 0;
                    if (pct != lastPercent)
                    {
                        lastPercent = pct;
                        progressCallback(new UpdateStatePayload(
                            "downloading",
                            info.CurrentVersion,
                            info.LatestVersion,
                            info.ReleaseNotes,
                            pct,
                            downloaded,
                            totalBytes,
                            string.Empty,
                            info.DownloadUrl
                        ));
                    }
                }
            }

            var fi = new FileInfo(tempFile);
            if (!fi.Exists || fi.Length < MinValidExeBytes)
            {
                if (File.Exists(tempFile)) File.Delete(tempFile);
                return (false, "Повреждённый файл обновления.");
            }

            // Validate PE MZ header
            await using (var fs = File.OpenRead(tempFile))
            {
                byte[] magic = new byte[2];
                if (await fs.ReadAsync(magic, ct) < 2 || magic[0] != (byte)'M' || magic[1] != (byte)'Z')
                {
                    return (false, "Файл не является исполняемым образом Windows.");
                }
            }

            // Verify SHA-256 if provided
            if (!string.IsNullOrWhiteSpace(info.Sha256))
            {
                using var sha = SHA256.Create();
                await using var fs = File.OpenRead(tempFile);
                string actual = Convert.ToHexString(await sha.ComputeHashAsync(fs, ct)).ToLowerInvariant();
                if (!string.Equals(actual, info.Sha256.Trim(), StringComparison.OrdinalIgnoreCase))
                {
                    if (File.Exists(tempFile)) File.Delete(tempFile);
                    return (false, "Ошибка проверки контрольной суммы SHA-256.");
                }
            }

            if (File.Exists(targetFile)) File.Delete(targetFile);
            File.Move(tempFile, targetFile);

            _stagedFilePath = targetFile;
            _readyInfo = info;
            return (true, string.Empty);
        }
        catch (Exception ex)
        {
            return (false, ex.Message);
        }
        finally
        {
            _downloadLock.Release();
        }
    }

    public bool ApplyAndRestart()
    {
        if (!HasReadyUpdate || string.IsNullOrWhiteSpace(_stagedFilePath)) return false;

        string? currentExe = Environment.ProcessPath;
        if (string.IsNullOrWhiteSpace(currentExe) || !File.Exists(currentExe)) return false;

        int pid = Environment.ProcessId;
        string scriptPath = Path.Combine(_updatesDir, "apply_update.ps1");

        string script =
            $"$pidToWait = {pid}\r\n" +
            $"$src = '{_stagedFilePath.Replace("'", "''")}'\r\n" +
            $"$dst = '{currentExe.Replace("'", "''")}'\r\n" +
            $"for ($i = 0; $i -lt 60; $i++) {{\r\n" +
            $"  if (-not (Get-Process -Id $pidToWait -ErrorAction SilentlyContinue)) {{ break }}\r\n" +
            $"  Start-Sleep -Milliseconds 250\r\n" +
            $"}}\r\n" +
            $"for ($j = 0; $j -lt 15; $j++) {{\r\n" +
            $"  try {{ Copy-Item -Path $src -Destination $dst -Force; break }} catch {{ Start-Sleep -Milliseconds 300 }}\r\n" +
            $"}}\r\n" +
            $"Start-Process -FilePath $dst\r\n";

        File.WriteAllText(scriptPath, script, Encoding.UTF8);

        Process.Start(new ProcessStartInfo
        {
            FileName = "powershell.exe",
            Arguments = $"-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File \"{scriptPath}\"",
            UseShellExecute = false,
            CreateNoWindow = true
        });

        return true;
    }

    private static string NormalizeVersion(string raw)
    {
        string clean = (raw ?? string.Empty).Trim().TrimStart('v', 'V');
        int dash = clean.IndexOf('-');
        if (dash >= 0) clean = clean[..dash];
        return clean;
    }

    private static bool IsNewerVersion(string latest, string current)
    {
        if (Version.TryParse(latest, out var lVer) && Version.TryParse(current, out var cVer))
        {
            return lVer > cVer;
        }
        return !string.Equals(latest, current, StringComparison.OrdinalIgnoreCase);
    }

    public void Dispose()
    {
        _http.Dispose();
        _downloadLock.Dispose();
    }
}
