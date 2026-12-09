using System.Diagnostics;
using System.IO;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Text.Json;
using System.Windows;
using System.Windows.Interop;
using Microsoft.Web.WebView2.Core;
using Microsoft.Win32;

namespace AuroraLauncher;

public partial class MainWindow : Window
{
    private const int WmNclButtonDown = 0x00A1;
    private const int HtCaption = 0x0002;

    [DllImport("user32.dll")]
    private static extern bool ReleaseCapture();

    [DllImport("user32.dll")]
    private static extern IntPtr SendMessage(IntPtr hWnd, int msg, int wParam, int lParam);

    private static readonly string ConfigDir = Path.Combine(
        Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData),
        "AuroraLauncher"
    );
    private static readonly string ConfigFile = Path.Combine(ConfigDir, "config.json");
    private static readonly string WebViewUserDataDir = Path.Combine(
        Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
        "AuroraLauncher",
        "WebView2"
    );

    private static readonly JsonSerializerOptions JsonOpts = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
        WriteIndented = true,
    };

    public MainWindow()
    {
        InitializeComponent();
        Loaded += OnLoaded;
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
        }
        catch (Exception ex)
        {
            MessageBox.Show(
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
                    Dispatcher.Invoke(Close);
                    break;

                case "config:load":
                    HandleConfigLoad();
                    break;

                case "config:save":
                    if (root.TryGetProperty("payload", out var cfgPayload))
                    {
                        HandleConfigSave(cfgPayload);
                    }
                    break;

                case "build:pick":
                    Dispatcher.Invoke(HandlePickBuild);
                    break;

                case "game:launch":
                    HandleLaunchGame(root.TryGetProperty("payload", out var launchPayload) ? launchPayload : default);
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

    private void HandleConfigLoad()
    {
        try
        {
            if (File.Exists(ConfigFile))
            {
                string raw = File.ReadAllText(ConfigFile);
                var data = JsonSerializer.Deserialize<JsonElement>(raw);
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
                lang = "auto"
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
