using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using System.Windows;
using System.Windows.Interop;
using System.Windows.Media;
using System.Windows.Media.Animation;
using AuroraLauncher.Services;
using Forms = System.Windows.Forms;
using WpfKey = System.Windows.Input.Key;

namespace AuroraLauncher;

public partial class TrayPopupWindow : Window
{
    private static readonly Dictionary<string, (string Open, string Settings, string Update, string Quit)> Labels = new()
    {
        ["ru"] = ("Открыть Aurora", "Настройки", "Проверить обновления", "Выйти полностью"),
        ["en"] = ("Open Aurora", "Settings", "Check for Updates", "Quit Launcher"),
        ["uk"] = ("Відкрити Aurora", "Налаштування", "Перевірити оновлення", "Вийти повністю"),
        ["de"] = ("Aurora öffnen", "Einstellungen", "Nach Updates suchen", "Beenden"),
        ["fr"] = ("Ouvrir Aurora", "Paramètres", "Vérifier les mises à jour", "Quitter"),
        ["es"] = ("Abrir Aurora", "Ajustes", "Buscar actualizaciones", "Salir"),
        ["pt"] = ("Abrir Aurora", "Configurações", "Verificar atualizações", "Sair"),
        ["pl"] = ("Otwórz Aurora", "Ustawienia", "Sprawdź aktualizacje", "Wyjdź"),
        ["tr"] = ("Aurora'yı Aç", "Ayarlar", "Güncellemeleri Denetle", "Çıkış")
    };

    public event Action? OpenLauncherRequested;
    public event Action? OpenSettingsRequested;
    public event Action? CheckUpdatesRequested;
    public event Action? QuitRequested;

    private DateTime _openedAtUtc = DateTime.MinValue;

    public TrayPopupWindow()
    {
        InitializeComponent();
        TxtVersion.Text = $"v{AutoUpdateService.CurrentVersion}";

        Deactivated += (_, _) =>
        {
            if ((DateTime.UtcNow - _openedAtUtc).TotalMilliseconds > 180 && IsVisible)
            {
                Hide();
            }
        };

        PreviewKeyDown += (_, e) =>
        {
            if (e.Key == WpfKey.Escape)
            {
                Hide();
            }
        };
    }

    public void ShowAtCursor(string languageCode = "ru")
    {
        ApplyLanguage(languageCode);
        _openedAtUtc = DateTime.UtcNow;

        RootCard.Opacity = 0;
        CardTranslate.Y = 8;

        Show();
        UpdateLayout();
        PositionNearCursor();
        Activate();

        var hwnd = new WindowInteropHelper(this).Handle;
        if (hwnd != IntPtr.Zero)
        {
            SetForegroundWindow(hwnd);
        }

        var ease = new CubicEase { EasingMode = EasingMode.EaseOut };
        RootCard.BeginAnimation(OpacityProperty, new DoubleAnimation(0, 1, TimeSpan.FromMilliseconds(150)) { EasingFunction = ease });
        CardTranslate.BeginAnimation(TranslateTransform.YProperty, new DoubleAnimation(8, 0, TimeSpan.FromMilliseconds(175)) { EasingFunction = ease });
    }

    private void ApplyLanguage(string languageCode)
    {
        if (!Labels.TryGetValue(languageCode, out var loc))
        {
            loc = Labels["ru"];
        }
        BtnOpenLauncher.Content = loc.Open;
        BtnOpenSettings.Content = loc.Settings;
        BtnCheckUpdates.Content = loc.Update;
        BtnQuit.Content = loc.Quit;
    }

    private void PositionNearCursor()
    {
        var cursorPx = Forms.Control.MousePosition;
        var screen = Forms.Screen.FromPoint(cursorPx);
        var workAreaPx = screen.WorkingArea;

        var source = PresentationSource.FromVisual(this);
        double scaleX = source?.CompositionTarget?.TransformToDevice.M11 ?? 1.0;
        double scaleY = source?.CompositionTarget?.TransformToDevice.M22 ?? 1.0;

        double cursorX = cursorPx.X / scaleX;
        double cursorY = cursorPx.Y / scaleY;
        double waLeft = workAreaPx.Left / scaleX;
        double waTop = workAreaPx.Top / scaleY;
        double waRight = workAreaPx.Right / scaleX;
        double waBottom = workAreaPx.Bottom / scaleY;

        double width = ActualWidth > 0 ? ActualWidth : Width;
        double height = ActualHeight > 0 ? ActualHeight : 175;

        double targetLeft = cursorX - width + 18;
        double targetTop = cursorY - height - 8;

        if (targetLeft + width > waRight - 4) targetLeft = waRight - width - 4;
        if (targetLeft < waLeft + 4) targetLeft = waLeft + 4;
        if (targetTop < waTop + 4) targetTop = Math.Min(cursorY + 8, waBottom - height - 4);
        if (targetTop + height > waBottom - 4) targetTop = waBottom - height - 4;

        Left = targetLeft;
        Top = targetTop;
    }

    private void OpenLauncher_Click(object sender, RoutedEventArgs e)
    {
        Hide();
        OpenLauncherRequested?.Invoke();
    }

    private void OpenSettings_Click(object sender, RoutedEventArgs e)
    {
        Hide();
        OpenSettingsRequested?.Invoke();
    }

    private void CheckUpdates_Click(object sender, RoutedEventArgs e)
    {
        Hide();
        CheckUpdatesRequested?.Invoke();
    }

    private void Quit_Click(object sender, RoutedEventArgs e)
    {
        Hide();
        QuitRequested?.Invoke();
    }

    [DllImport("user32.dll")]
    private static extern bool SetForegroundWindow(IntPtr hWnd);
}
