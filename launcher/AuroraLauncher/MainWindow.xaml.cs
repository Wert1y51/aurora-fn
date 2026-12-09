using System.ComponentModel;
using System.Diagnostics;
using System.Drawing;
using System.Globalization;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Text;
using System.Text.Json;
using System.Windows;
using System.Windows.Interop;
using AuroraLauncher.Services;
using Microsoft.Web.WebView2.Core;
using Microsoft.Win32;
using Forms = System.Windows.Forms;

namespace AuroraLauncher;

public partial class MainWindow : Window
{
    private const int WmNclButtonDown = 0x00A1;
    private const int HtCaption = 0x0002;
    private const string SiteBaseUrl = "https://aurora-fn-bice.vercel.app";

    [DllImport("user32.dll")]
    private static extern bool ReleaseCapture();

    [DllImport("user32.dll")]
    private static extern IntPtr SendMessage(IntPtr hWnd, int msg, int wParam, int lParam);

    private static readonly string ConfigDir = Path.Combine(
        Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData),
        "AuroraLauncher"
    );
    private static readonly string ConfigFile = Path.Combine(ConfigDir, "config.json");
    private static readonly string LocalAppDataDir = Path.Combine(
        Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
        "AuroraLauncher"
    );
    private static readonly string WebViewUserDataDir = Path.Combine(LocalAppDataDir, "WebView2");

    private static readonly JsonSerializerOptions JsonOpts = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
        WriteIndented = true,
    };

    private readonly AutoUpdateService _updater = new(LocalAppDataDir);
    private CancellationTokenSource? _authCts;
    private Forms.NotifyIcon? _notifyIcon;
    private Icon? _trayIconHandle;
    private TrayPopupWindow? _trayPopup;
    private UpdateInfo? _latestUpdate;
    private bool _minimizeToTray = true;
    private string _currentLang = "ru";
    private bool _isExiting;

    public MainWindow()
    {
        InitializeComponent();
        InitializeTray();
        Loaded += OnLoaded;
        Closing += OnMainClosing;
    }

    private void InitializeTray()
    {
        try
        {
            var res = System.Windows.Application.GetResourceStream(new Uri("pack://application:,,,/Assets/aurora.ico"));
            if (res?.Stream is not null)
            {
                _trayIconHandle = new Icon(res.Stream);
            }
        }
        catch
        {
            _trayIconHandle = SystemIcons.Application;
        }

        _trayPopup = new TrayPopupWindow();
        _trayPopup.OpenLauncherRequested += () => RestoreFromTray();
        _trayPopup.OpenSettingsRequested += () =>
        {
            RestoreFromTray();
            SendToWeb(new { type = "nav:goto", payload = new { tab = "settings" } });
        };
        _trayPopup.CheckUpdatesRequested += () =>
        {
            RestoreFromTray();
            SendToWeb(new { type = "nav:goto", payload = new { tab = "settings" } });
            _ = CheckUpdatesAsync();
        };
        _trayPopup.QuitRequested += QuitApplication;

        _notifyIcon = new Forms.NotifyIcon
        {
            Icon = _trayIconHandle ?? SystemIcons.Application,
            Text = $"Aurora Launcher v{AutoUpdateService.CurrentVersion}",
            Visible = true
        };

        _notifyIcon.MouseClick += (_, e) =>
        {
            if (e.Button == Forms.MouseButtons.Left)
            {
                Dispatcher.Invoke(RestoreFromTray);
            }
            else if (e.Button == Forms.MouseButtons.Right)
            {
                Dispatcher.Invoke(() => _trayPopup?.ShowAtCursor(ResolveTrayLanguage()));
            }
        };
    }

    private string ResolveTrayLanguage()
    {
        if (!string.IsNullOrWhiteSpace(_currentLang) && _currentLang != "auto")
        {
            return _currentLang;
        }
        return CultureInfo.CurrentUICulture.TwoLetterISOLanguageName.ToLowerInvariant();
    }

    private void RestoreFromTray()
    {
        if (!IsVisible) Show();
        if (WindowState == WindowState.Minimized) WindowState = WindowState.Normal;
        Activate();
        Topmost = true;
        Topmost = false;
        Focus();
    }

    private void HideToTray()
    {
        Hide();
    }

    private void QuitApplication()
    {
        _isExiting = true;
        _authCts?.Cancel();
        if (_notifyIcon is not null)
        {
            _notifyIcon.Visible = false;
            _notifyIcon.Dispose();
            _notifyIcon = null;
        }
        _trayIconHandle?.Dispose();
        _trayPopup?.Close();
        _updater.Dispose();
        System.Windows.Application.Current.Shutdown();
    }

    private void OnMainClosing(object? sender, CancelEventArgs e)
    {
        if (!_isExiting && _minimizeToTray)
        {
            e.Cancel = true;
            HideToTray();
        }
    }

    private async void OnLoaded(object sender, RoutedEventArgs e)
    {
        try
        {
            Directory.CreateDirectory(WebViewUserDataDir);
            var env = await CoreWebView2Environment.CreateAsync(null, WebViewUserDataDir);
            await WebView.EnsureCoreWebView2Async(env);

            WebView.CoreWebView2.Settings.AreDefaultContextMenusEnabled = false;
            WebView.CoreWebView2.Settings.AreDevToolsEnabled = false;
            WebView.CoreWebView2.Settings.IsStatusBarEnabled = false;
            WebView.CoreWebView2.Settings.IsZoomControlEnabled = false;

            WebView.CoreWebView2.WebMessageReceived += OnWebMessageReceived;

            string html = LoadEmbeddedHtml();
            WebView.CoreWebView2.NavigateToString(html);

            _ = Task.Run(async () =>
            {
                await Task.Delay(2500);
                await CheckUpdatesAsync();
            });
        }
        catch (Exception ex)
        {
            System.Windows.MessageBox.Show(
                $"Не удалось запустить WebView2: {ex.Message}\n\nУбедитесь, что установлен Microsoft Edge WebView2 Runtime.",
                "Aurora Launcher",
                MessageBoxButton.OK,
                MessageBoxImage.Error
            );
        }
    }

    private static string ReadResource(string resourceName)
    {
        var asm = Assembly.GetExecutingAssembly();
        using Stream? stream = asm.GetManifestResourceStream(resourceName);
        if (stream is null) return "";
        using var reader = new StreamReader(stream);
        return reader.ReadToEnd();
    }

    private static string LoadEmbeddedHtml()
    {
        string html = ReadResource("AuroraLauncher.wwwroot.index.html");
        if (string.IsNullOrEmpty(html))
        {
            return "<html><body style='background:#000;color:#fff;font-family:sans-serif'>UI resource missing</body></html>";
        }
        string bundle = ReadResource("AuroraLauncher.wwwroot.letterA3d.bundle.js");
        return html.Replace("<!-- LETTER_A_SCRIPT -->", $"<script>{bundle}</script>");
    }

    private void SendToWeb(object payload)
    {
        if (WebView.CoreWebView2 is null) return;
        string json = JsonSerializer.Serialize(payload, JsonOpts);
        Dispatcher.Invoke(() => WebView.CoreWebView2.PostWebMessageAsJson(json));
    }

    private void OnWebMessageReceived(object? sender, CoreWebView2WebMessageReceivedEventArgs e)
    {
        try
        {
            using var doc = JsonDocument.Parse(e.WebMessageAsJson);
            var root = doc.RootElement;
            string type = root.TryGetProperty("type", out var tProp) ? tProp.GetString() ?? "" : "";

            switch (type)
            {
                case "window:drag":
                    Dispatcher.Invoke(() =>
                    {
                        var hwnd = new WindowInteropHelper(this).Handle;
                        ReleaseCapture();
                        SendMessage(hwnd, WmNclButtonDown, HtCaption, 0);
                    });
                    break;

                case "window:minimize":
                    Dispatcher.Invoke(() => WindowState = WindowState.Minimized);
                    break;

                case "window:maximize":
                    Dispatcher.Invoke(() =>
                        WindowState = WindowState == WindowState.Maximized
                            ? WindowState.Normal
                            : WindowState.Maximized
                    );
                    break;

                case "window:close":
                    Dispatcher.Invoke(() =>
                    {
                        if (_minimizeToTray)
                        {
                            HideToTray();
                        }
                        else
                        {
                            QuitApplication();
                        }
                    });
                    break;

                case "config:load":
                    HandleConfigLoad();
                    SendToWeb(new { type = "app:version", payload = new { version = AutoUpdateService.CurrentVersion } });
                    break;

                case "config:save":
                    if (root.TryGetProperty("payload", out var cfgPayload))
                    {
                        SyncHostPrefs(cfgPayload);
                        HandleConfigSave(cfgPayload);
                    }
                    break;

                case "build:pick":
                    Dispatcher.Invoke(HandlePickBuild);
                    break;

                case "game:launch":
                    HandleLaunchGame(root.TryGetProperty("payload", out var launchPayload) ? launchPayload : default);
                    break;

                case "auth:login":
                    _ = StartDiscordLoginAsync();
                    break;

                case "shortcut:create":
                    HandleCreateDesktopShortcut();
                    break;

                case "update:check":
                    _ = CheckUpdatesAsync();
                    break;

                case "update:download":
                    _ = DownloadUpdateAsync();
                    break;

                case "update:install":
                    if (_updater.ApplyAndRestart())
                    {
                        Dispatcher.Invoke(QuitApplication);
                    }
                    break;

                case "external:open":
                    if (root.TryGetProperty("url", out var urlProp))
                    {
                        string? url = urlProp.GetString();
                        if (!string.IsNullOrWhiteSpace(url) &&
                            (url.StartsWith("https://", StringComparison.OrdinalIgnoreCase) ||
                             url.StartsWith("http://", StringComparison.OrdinalIgnoreCase)))
                        {
                            Process.Start(new ProcessStartInfo(url) { UseShellExecute = true });
                        }
                    }
                    break;
            }
        }
        catch (Exception ex)
        {
            SendToWeb(new { type = "error", message = ex.Message });
        }
    }

    private void SyncHostPrefs(JsonElement cfg)
    {
        if (cfg.ValueKind != JsonValueKind.Object) return;
        if (cfg.TryGetProperty("minimizeToTray", out var mProp) &&
            (mProp.ValueKind == JsonValueKind.True || mProp.ValueKind == JsonValueKind.False))
        {
            _minimizeToTray = mProp.GetBoolean();
        }
        if (cfg.TryGetProperty("lang", out var lProp) && lProp.ValueKind == JsonValueKind.String)
        {
            _currentLang = lProp.GetString() ?? "auto";
        }
    }

    private async Task CheckUpdatesAsync()
    {
        string current = AutoUpdateService.CurrentVersion;
        SendToWeb(new
        {
            type = "update:state",
            payload = new UpdateStatePayload("checking", current, current, "", 0, 0, 0, "", "")
        });

        try
        {
            UpdateInfo info = await _updater.CheckForUpdateAsync();
            _latestUpdate = info;
            string nextState = _updater.HasReadyUpdate ? "ready" : (info.UpdateAvailable ? "available" : "up_to_date");
            SendToWeb(new
            {
                type = "update:state",
                payload = new UpdateStatePayload(
                    nextState,
                    info.CurrentVersion,
                    info.LatestVersion,
                    info.ReleaseNotes,
                    0,
                    0,
                    0,
                    "",
                    info.DownloadUrl
                )
            });
        }
        catch (Exception ex)
        {
            SendToWeb(new
            {
                type = "update:state",
                payload = new UpdateStatePayload("error", current, current, "", 0, 0, 0, ex.Message, "")
            });
        }
    }

    private async Task DownloadUpdateAsync()
    {
        if (_latestUpdate is null || !_latestUpdate.UpdateAvailable)
        {
            _latestUpdate = await _updater.CheckForUpdateAsync();
        }
        if (_latestUpdate is null || !_latestUpdate.UpdateAvailable) return;

        var (ok, err) = await _updater.DownloadUpdateAsync(_latestUpdate, state =>
        {
            SendToWeb(new { type = "update:state", payload = state });
        });

        SendToWeb(new
        {
            type = "update:state",
            payload = new UpdateStatePayload(
                ok ? "ready" : "error",
                _latestUpdate.CurrentVersion,
                _latestUpdate.LatestVersion,
                _latestUpdate.ReleaseNotes,
                ok ? 100 : 0,
                0,
                0,
                ok ? "" : err,
                _latestUpdate.DownloadUrl
            )
        });
    }

    private async Task StartDiscordLoginAsync()
    {
        _authCts?.Cancel();
        _authCts?.Dispose();
        _authCts = new CancellationTokenSource(TimeSpan.FromMinutes(3));
        CancellationToken ct = _authCts.Token;

        int port;
        using (var probe = new TcpListener(IPAddress.Loopback, 0))
        {
            probe.Start();
            port = ((IPEndPoint)probe.LocalEndpoint).Port;
        }

        using var listener = new HttpListener();
        listener.Prefixes.Add($"http://127.0.0.1:{port}/auth/callback/");
        listener.Start();

        using var reg = ct.Register(() =>
        {
            try { listener.Stop(); } catch { }
        });

        try
        {
            string authUrl = $"{SiteBaseUrl}/api/auth/discord?target=launcher&port={port}";
            Process.Start(new ProcessStartInfo(authUrl) { UseShellExecute = true });

            while (!ct.IsCancellationRequested)
            {
                HttpListenerContext ctx = await listener.GetContextAsync().WaitAsync(ct);
                string? encoded = ctx.Request.QueryString["discord_user"];
                string? error = ctx.Request.QueryString["error"];

                bool ok = !string.IsNullOrWhiteSpace(encoded) && string.IsNullOrWhiteSpace(error);
                string html = ok
                    ? "<!doctype html><html lang='ru'><head><meta charset='utf-8'><title>Aurora Launcher</title><style>body{margin:0;height:100vh;display:grid;place-items:center;background:#000;color:#fff;font-family:'Segoe UI',sans-serif}div{padding:28px 34px;border-radius:18px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.04);text-align:center}h1{margin:0 0 8px;font-size:20px}p{margin:0;color:#98a2b3;font-size:14px}</style></head><body><div><h1>Вход выполнен</h1><p>Можете закрыть эту вкладку и вернуться в Aurora Launcher.</p></div></body></html>"
                    : "<!doctype html><html lang='ru'><head><meta charset='utf-8'><title>Aurora Launcher</title><style>body{margin:0;height:100vh;display:grid;place-items:center;background:#000;color:#fff;font-family:'Segoe UI',sans-serif}div{padding:28px 34px;border-radius:18px;border:1px solid rgba(239,68,68,.35);background:rgba(239,68,68,.06);text-align:center}h1{margin:0 0 8px;font-size:20px}p{margin:0;color:#fca5a5;font-size:14px}</style></head><body><div><h1>Ошибка входа</h1><p>Вернитесь в Aurora Launcher и попробуйте ещё раз.</p></div></body></html>";

                byte[] buf = Encoding.UTF8.GetBytes(html);
                ctx.Response.StatusCode = 200;
                ctx.Response.ContentType = "text/html; charset=utf-8";
                ctx.Response.ContentLength64 = buf.Length;
                await ctx.Response.OutputStream.WriteAsync(buf, ct);
                ctx.Response.Close();

                if (ok && encoded is not null)
                {
                    string pad = encoded.Replace('-', '+').Replace('_', '/');
                    switch (pad.Length % 4)
                    {
                        case 2: pad += "=="; break;
                        case 3: pad += "="; break;
                    }
                    string jsonStr = Encoding.UTF8.GetString(Convert.FromBase64String(pad));
                    var userObj = JsonSerializer.Deserialize<JsonElement>(jsonStr);
                    SendToWeb(new { type = "auth:success", payload = userObj });
                    Dispatcher.Invoke(RestoreFromTray);
                    return;
                }

                SendToWeb(new { type = "auth:error", payload = new { message = error ?? "auth_failed" } });
                return;
            }
        }
        catch (OperationCanceledException)
        {
            // Cancelled or timed out
        }
        catch (Exception ex)
        {
            SendToWeb(new { type = "auth:error", payload = new { message = ex.Message } });
        }
    }

    private void HandleCreateDesktopShortcut()
    {
        try
        {
            string? exePath = Environment.ProcessPath;
            if (string.IsNullOrWhiteSpace(exePath))
            {
                SendToWeb(new { type = "shortcut:created", payload = new { ok = false, code = "error" } });
                return;
            }

            string desktop = Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory);
            string lnkPath = Path.Combine(desktop, "Aurora Launcher.lnk");
            string workDir = Path.GetDirectoryName(exePath) ?? desktop;

            string escapedLnk = lnkPath.Replace("'", "''");
            string escapedExe = exePath.Replace("'", "''");
            string escapedDir = workDir.Replace("'", "''");

            string script =
                $"$ws = New-Object -ComObject WScript.Shell; " +
                $"$s = $ws.CreateShortcut('{escapedLnk}'); " +
                $"$s.TargetPath = '{escapedExe}'; " +
                $"$s.WorkingDirectory = '{escapedDir}'; " +
                $"$s.IconLocation = '{escapedExe},0'; " +
                $"$s.Description = 'Aurora Launcher — Season X'; " +
                $"$s.Save()";

            var psi = new ProcessStartInfo
            {
                FileName = "powershell.exe",
                Arguments = $"-NoProfile -NonInteractive -WindowStyle Hidden -Command \"{script}\"",
                UseShellExecute = false,
                CreateNoWindow = true,
            };
            using var proc = Process.Start(psi);
            proc?.WaitForExit(8000);

            bool created = File.Exists(lnkPath);
            SendToWeb(new { type = "shortcut:created", payload = new { ok = created, path = lnkPath } });
        }
        catch (Exception ex)
        {
            SendToWeb(new { type = "shortcut:created", payload = new { ok = false, detail = ex.Message } });
        }
    }

    private void HandleConfigLoad()
    {
        try
        {
            if (File.Exists(ConfigFile))
            {
                string raw = File.ReadAllText(ConfigFile);
                var data = JsonSerializer.Deserialize<JsonElement>(raw);
                SyncHostPrefs(data);
                SendToWeb(new { type = "config:loaded", payload = data });
                return;
            }
        }
        catch
        {
            // Return default config below
        }

        SendToWeb(new
        {
            type = "config:loaded",
            payload = new
            {
                buildPath = "",
                exeFound = false,
                pakCount = 0,
                theme = "oled",
                compactSidebar = false,
                minimizeToTray = true,
                lang = "auto",
                anim3d = true,
                animStars = true,
                animUi = true,
                animBlur = true,
                profile = (object?)null,
                profileMeta = new { }
            }
        });
    }

    private static void HandleConfigSave(JsonElement payload)
    {
        Directory.CreateDirectory(ConfigDir);
        File.WriteAllText(ConfigFile, JsonSerializer.Serialize(payload, JsonOpts));
    }

    private void HandlePickBuild()
    {
        var dialog = new OpenFolderDialog
        {
            Title = "Выберите папку с билдом Fortnite 10.40"
        };

        if (dialog.ShowDialog(this) != true) return;

        string folder = dialog.FolderName;
        string exePath = Path.Combine(folder, "FortniteGame", "Binaries", "Win64", "FortniteClient-Win64-Shipping.exe");
        bool exeFound = File.Exists(exePath);

        string paksDir = Path.Combine(folder, "FortniteGame", "Content", "Paks");
        int pakCount = Directory.Exists(paksDir)
            ? Directory.GetFiles(paksDir, "*.pak", SearchOption.TopDirectoryOnly).Length
            : 0;

        SendToWeb(new
        {
            type = "build:picked",
            payload = new
            {
                ok = exeFound,
                path = folder,
                exeFound,
                pakCount
            }
        });
    }

    private void HandleLaunchGame(JsonElement payload)
    {
        string buildPath = payload.ValueKind == JsonValueKind.Object && payload.TryGetProperty("buildPath", out var bp)
            ? bp.GetString() ?? ""
            : "";

        if (string.IsNullOrWhiteSpace(buildPath))
        {
            SendToWeb(new { type = "game:status", payload = new { ok = false, code = "no_build" } });
            return;
        }

        string exePath = Path.Combine(buildPath, "FortniteGame", "Binaries", "Win64", "FortniteClient-Win64-Shipping.exe");
        if (!File.Exists(exePath))
        {
            SendToWeb(new { type = "game:status", payload = new { ok = false, code = "no_exe" } });
            return;
        }

        try
        {
            var psi = new ProcessStartInfo
            {
                FileName = exePath,
                WorkingDirectory = Path.GetDirectoryName(exePath) ?? buildPath,
                Arguments = "-dx11 -nosplash -USEALLAVAILABLECORES -noeac",
                UseShellExecute = true
            };
            Process.Start(psi);

            SendToWeb(new { type = "game:status", payload = new { ok = true, code = "launched" } });
        }
        catch (Exception ex)
        {
            SendToWeb(new { type = "game:status", payload = new { ok = false, code = "launch_error", detail = ex.Message } });
        }
    }
}
