; Instalador do Lumen Player (Inno Setup 6/7).
; Compile com tools\build_installer.ps1 ou:
;   ISCC.exe /DAppVersion=1.0.0 build\installer.iss

#define AppName "Lumen Player"
#ifndef AppVersion
  #define AppVersion "1.0.0"
#endif
#define AppPublisher "Lumen"
#define AppExe "LumenPlayer.exe"
#define ProjectRoot ".."

[Setup]
AppId={{90252D27-329C-4D4D-A887-E82672DC608C}
AppName={#AppName}
AppVersion={#AppVersion}
AppVerName={#AppName} {#AppVersion}
AppPublisher={#AppPublisher}
DisableProgramGroupPage=yes
DefaultDirName={autopf}\{#AppName}
DefaultGroupName={#AppName}
UninstallDisplayName={#AppName}
UninstallDisplayIcon={app}\{#AppExe}
OutputDir={#ProjectRoot}\release
OutputBaseFilename=LumenPlayer-Setup-{#AppVersion}
SetupIconFile={#ProjectRoot}\build\icon.ico
WizardStyle=modern
WizardImageFile=wizard.bmp
WizardSmallImageFile=wizard_small.bmp
WizardImageStretch=no
WizardImageAlphaFormat=none
Compression=lzma2/ultra64
SolidCompression=yes
LZMANumBlockThreads=4
PrivilegesRequired=lowest
PrivilegesRequiredOverridesAllowed=
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
MinVersion=10.0
CloseApplications=yes
RestartApplications=no
AllowNoIcons=yes
VersionInfoVersion={#AppVersion}
VersionInfoCompany={#AppPublisher}
VersionInfoDescription={#AppName} - instalador
VersionInfoProductName={#AppName}
VersionInfoProductVersion={#AppVersion}
VersionInfoCopyright=Uso livre
SetupLogging=yes
; Mostra o Lumen Player no Windows em "Aplicativos padrão"
ChangesAssociations=yes

[Languages]
Name: "brazilianportuguese"; MessagesFile: "compiler:Languages\BrazilianPortuguese.isl"
Name: "english"; MessagesFile: "compiler:Default.isl"

[CustomMessages]
brazilianportuguese.ShortcutsTitle=Atalhos
brazilianportuguese.ShortcutsSubtitle=Onde criar os atalhos do {#AppName}?
brazilianportuguese.ShortcutsDesc=Marque os atalhos que deseja criar. Você poderá alterá-los depois.
brazilianportuguese.DesktopIcon=Criar atalho na Área de Trabalho
brazilianportuguese.StartMenuIcon=Criar atalho no Menu Iniciar
english.ShortcutsTitle=Shortcuts
english.ShortcutsSubtitle=Where should {#AppName} shortcuts be created?
english.ShortcutsDesc=Select the shortcuts you want to create. You can change them later.
english.DesktopIcon=Create a desktop shortcut
english.StartMenuIcon=Create a Start Menu shortcut

[Files]
Source: "{#ProjectRoot}\release\win-unpacked\*"; DestDir: "{app}"; \
    Flags: ignoreversion recursesubdirs createallsubdirs

[Icons]
Name: "{group}\{#AppName}"; Filename: "{app}\{#AppExe}"; \
    Comment: "Player de música para Windows 11"; \
    Check: WantsStartMenuIcon
Name: "{group}\{cm:UninstallProgram,{#AppName}}"; Filename: "{uninstallexe}"; \
    Check: WantsStartMenuIcon
Name: "{autodesktop}\{#AppName}"; Filename: "{app}\{#AppExe}"; \
    Comment: "Player de música para Windows 11"; \
    Check: WantsDesktopIcon

[Run]
Filename: "{app}\{#AppExe}"; Description: "{cm:LaunchProgram,{#AppName}}"; \
    Flags: nowait postinstall skipifsilent unchecked

[UninstallDelete]
Type: dirifempty; Name: "{app}"

[Registry]
; Registro do aplicativo (aparece em Configurações > Aplicativos padrão)
Root: HKCU; Subkey: "Software\Lumen\LumenPlayer\Capabilities"; ValueType: string; ValueName: "ApplicationName"; ValueData: "{#AppName}"; Flags: uninsdeletekey
Root: HKCU; Subkey: "Software\Lumen\LumenPlayer\Capabilities"; ValueType: string; ValueName: "ApplicationDescription"; ValueData: "Player de música elegante para Windows 11"
Root: HKCU; Subkey: "Software\Lumen\LumenPlayer\Capabilities"; ValueType: string; ValueName: "ApplicationIcon"; ValueData: """{app}\{#AppExe}"",0"
Root: HKCU; Subkey: "Software\Lumen\LumenPlayer\Capabilities\DefaultIcon"; ValueType: string; ValueName: ""; ValueData: """{app}\{#AppExe}"",0"
Root: HKCU; Subkey: "Software\RegisteredApplications"; ValueType: string; ValueName: "LumenPlayer"; ValueData: "Software\Lumen\LumenPlayer\Capabilities"; Flags: uninsdeletevalue

; ProgID (abre arquivos de áudio no Lumen Player)
Root: HKCU; Subkey: "Software\Classes\LumenPlayer.audio"; ValueType: string; ValueName: ""; ValueData: "Arquivo de áudio (Lumen Player)"; Flags: uninsdeletekey
Root: HKCU; Subkey: "Software\Classes\LumenPlayer.audio\DefaultIcon"; ValueType: string; ValueName: ""; ValueData: """{app}\{#AppExe}"",0"
Root: HKCU; Subkey: "Software\Classes\LumenPlayer.audio\shell\open"; ValueType: string; ValueName: "FriendlyAppName"; ValueData: "{#AppName}"
Root: HKCU; Subkey: "Software\Classes\LumenPlayer.audio\shell\open\command"; ValueType: string; ValueName: ""; ValueData: """{app}\{#AppExe}"" ""%1"""

; Registro por aplicativo (Windows usa para "Abrir com")
Root: HKCU; Subkey: "Software\Classes\Applications\{#AppExe}\DefaultIcon"; ValueType: string; ValueName: ""; ValueData: """{app}\{#AppExe}"",0"; Flags: uninsdeletekey
Root: HKCU; Subkey: "Software\Classes\Applications\{#AppExe}\shell\open\command"; ValueType: string; ValueName: ""; ValueData: """{app}\{#AppExe}"" ""%1"""
Root: HKCU; Subkey: "Software\Classes\Applications\{#AppExe}\SupportedTypes"; ValueType: string; ValueName: ".mp3"; ValueData: ""
Root: HKCU; Subkey: "Software\Classes\Applications\{#AppExe}\SupportedTypes"; ValueType: string; ValueName: ".m4a"; ValueData: ""
Root: HKCU; Subkey: "Software\Classes\Applications\{#AppExe}\SupportedTypes"; ValueType: string; ValueName: ".m4b"; ValueData: ""
Root: HKCU; Subkey: "Software\Classes\Applications\{#AppExe}\SupportedTypes"; ValueType: string; ValueName: ".aac"; ValueData: ""
Root: HKCU; Subkey: "Software\Classes\Applications\{#AppExe}\SupportedTypes"; ValueType: string; ValueName: ".wav"; ValueData: ""
Root: HKCU; Subkey: "Software\Classes\Applications\{#AppExe}\SupportedTypes"; ValueType: string; ValueName: ".flac"; ValueData: ""
Root: HKCU; Subkey: "Software\Classes\Applications\{#AppExe}\SupportedTypes"; ValueType: string; ValueName: ".ogg"; ValueData: ""
Root: HKCU; Subkey: "Software\Classes\Applications\{#AppExe}\SupportedTypes"; ValueType: string; ValueName: ".oga"; ValueData: ""
Root: HKCU; Subkey: "Software\Classes\Applications\{#AppExe}\SupportedTypes"; ValueType: string; ValueName: ".opus"; ValueData: ""
Root: HKCU; Subkey: "Software\Classes\Applications\{#AppExe}\SupportedTypes"; ValueType: string; ValueName: ".webm"; ValueData: ""
Root: HKCU; Subkey: "Software\Classes\Applications\{#AppExe}\SupportedTypes"; ValueType: string; ValueName: ".weba"; ValueData: ""
Root: HKCU; Subkey: "Software\Classes\Applications\{#AppExe}\SupportedTypes"; ValueType: string; ValueName: ".wma"; ValueData: ""
Root: HKCU; Subkey: "Software\Classes\Applications\{#AppExe}\SupportedTypes"; ValueType: string; ValueName: ".aif"; ValueData: ""
Root: HKCU; Subkey: "Software\Classes\Applications\{#AppExe}\SupportedTypes"; ValueType: string; ValueName: ".aiff"; ValueData: ""
Root: HKCU; Subkey: "Software\Classes\Applications\{#AppExe}\SupportedTypes"; ValueType: string; ValueName: ".alac"; ValueData: ""
Root: HKCU; Subkey: "Software\Classes\Applications\{#AppExe}\SupportedTypes"; ValueType: string; ValueName: ".ape"; ValueData: ""
Root: HKCU; Subkey: "Software\Classes\Applications\{#AppExe}\SupportedTypes"; ValueType: string; ValueName: ".wv"; ValueData: ""
Root: HKCU; Subkey: "Software\Classes\Applications\{#AppExe}\SupportedTypes"; ValueType: string; ValueName: ".mpc"; ValueData: ""

; Associações declaradas (o usuário escolhe o padrão nas Configurações do Windows)
Root: HKCU; Subkey: "Software\Lumen\LumenPlayer\Capabilities\FileAssociations"; ValueType: string; ValueName: ".mp3"; ValueData: "LumenPlayer.audio"
Root: HKCU; Subkey: "Software\Lumen\LumenPlayer\Capabilities\FileAssociations"; ValueType: string; ValueName: ".m4a"; ValueData: "LumenPlayer.audio"
Root: HKCU; Subkey: "Software\Lumen\LumenPlayer\Capabilities\FileAssociations"; ValueType: string; ValueName: ".m4b"; ValueData: "LumenPlayer.audio"
Root: HKCU; Subkey: "Software\Lumen\LumenPlayer\Capabilities\FileAssociations"; ValueType: string; ValueName: ".aac"; ValueData: "LumenPlayer.audio"
Root: HKCU; Subkey: "Software\Lumen\LumenPlayer\Capabilities\FileAssociations"; ValueType: string; ValueName: ".wav"; ValueData: "LumenPlayer.audio"
Root: HKCU; Subkey: "Software\Lumen\LumenPlayer\Capabilities\FileAssociations"; ValueType: string; ValueName: ".flac"; ValueData: "LumenPlayer.audio"
Root: HKCU; Subkey: "Software\Lumen\LumenPlayer\Capabilities\FileAssociations"; ValueType: string; ValueName: ".ogg"; ValueData: "LumenPlayer.audio"
Root: HKCU; Subkey: "Software\Lumen\LumenPlayer\Capabilities\FileAssociations"; ValueType: string; ValueName: ".oga"; ValueData: "LumenPlayer.audio"
Root: HKCU; Subkey: "Software\Lumen\LumenPlayer\Capabilities\FileAssociations"; ValueType: string; ValueName: ".opus"; ValueData: "LumenPlayer.audio"
Root: HKCU; Subkey: "Software\Lumen\LumenPlayer\Capabilities\FileAssociations"; ValueType: string; ValueName: ".webm"; ValueData: "LumenPlayer.audio"
Root: HKCU; Subkey: "Software\Lumen\LumenPlayer\Capabilities\FileAssociations"; ValueType: string; ValueName: ".weba"; ValueData: "LumenPlayer.audio"
Root: HKCU; Subkey: "Software\Lumen\LumenPlayer\Capabilities\FileAssociations"; ValueType: string; ValueName: ".wma"; ValueData: "LumenPlayer.audio"
Root: HKCU; Subkey: "Software\Lumen\LumenPlayer\Capabilities\FileAssociations"; ValueType: string; ValueName: ".aif"; ValueData: "LumenPlayer.audio"
Root: HKCU; Subkey: "Software\Lumen\LumenPlayer\Capabilities\FileAssociations"; ValueType: string; ValueName: ".aiff"; ValueData: "LumenPlayer.audio"
Root: HKCU; Subkey: "Software\Lumen\LumenPlayer\Capabilities\FileAssociations"; ValueType: string; ValueName: ".alac"; ValueData: "LumenPlayer.audio"
Root: HKCU; Subkey: "Software\Lumen\LumenPlayer\Capabilities\FileAssociations"; ValueType: string; ValueName: ".ape"; ValueData: "LumenPlayer.audio"
Root: HKCU; Subkey: "Software\Lumen\LumenPlayer\Capabilities\FileAssociations"; ValueType: string; ValueName: ".wv"; ValueData: "LumenPlayer.audio"
Root: HKCU; Subkey: "Software\Lumen\LumenPlayer\Capabilities\FileAssociations"; ValueType: string; ValueName: ".mpc"; ValueData: "LumenPlayer.audio"

; OpenWithProgids (oferece o Lumen no menu "Abrir com", sem forçar padrão)
Root: HKCU; Subkey: "Software\Classes\.mp3\OpenWithProgids"; ValueType: string; ValueName: "LumenPlayer.audio"; ValueData: ""; Flags: uninsdeletevalue
Root: HKCU; Subkey: "Software\Classes\.m4a\OpenWithProgids"; ValueType: string; ValueName: "LumenPlayer.audio"; ValueData: ""; Flags: uninsdeletevalue
Root: HKCU; Subkey: "Software\Classes\.m4b\OpenWithProgids"; ValueType: string; ValueName: "LumenPlayer.audio"; ValueData: ""; Flags: uninsdeletevalue
Root: HKCU; Subkey: "Software\Classes\.aac\OpenWithProgids"; ValueType: string; ValueName: "LumenPlayer.audio"; ValueData: ""; Flags: uninsdeletevalue
Root: HKCU; Subkey: "Software\Classes\.wav\OpenWithProgids"; ValueType: string; ValueName: "LumenPlayer.audio"; ValueData: ""; Flags: uninsdeletevalue
Root: HKCU; Subkey: "Software\Classes\.flac\OpenWithProgids"; ValueType: string; ValueName: "LumenPlayer.audio"; ValueData: ""; Flags: uninsdeletevalue
Root: HKCU; Subkey: "Software\Classes\.ogg\OpenWithProgids"; ValueType: string; ValueName: "LumenPlayer.audio"; ValueData: ""; Flags: uninsdeletevalue
Root: HKCU; Subkey: "Software\Classes\.oga\OpenWithProgids"; ValueType: string; ValueName: "LumenPlayer.audio"; ValueData: ""; Flags: uninsdeletevalue
Root: HKCU; Subkey: "Software\Classes\.opus\OpenWithProgids"; ValueType: string; ValueName: "LumenPlayer.audio"; ValueData: ""; Flags: uninsdeletevalue
Root: HKCU; Subkey: "Software\Classes\.webm\OpenWithProgids"; ValueType: string; ValueName: "LumenPlayer.audio"; ValueData: ""; Flags: uninsdeletevalue
Root: HKCU; Subkey: "Software\Classes\.weba\OpenWithProgids"; ValueType: string; ValueName: "LumenPlayer.audio"; ValueData: ""; Flags: uninsdeletevalue
Root: HKCU; Subkey: "Software\Classes\.wma\OpenWithProgids"; ValueType: string; ValueName: "LumenPlayer.audio"; ValueData: ""; Flags: uninsdeletevalue
Root: HKCU; Subkey: "Software\Classes\.aif\OpenWithProgids"; ValueType: string; ValueName: "LumenPlayer.audio"; ValueData: ""; Flags: uninsdeletevalue
Root: HKCU; Subkey: "Software\Classes\.aiff\OpenWithProgids"; ValueType: string; ValueName: "LumenPlayer.audio"; ValueData: ""; Flags: uninsdeletevalue
Root: HKCU; Subkey: "Software\Classes\.alac\OpenWithProgids"; ValueType: string; ValueName: "LumenPlayer.audio"; ValueData: ""; Flags: uninsdeletevalue
Root: HKCU; Subkey: "Software\Classes\.ape\OpenWithProgids"; ValueType: string; ValueName: "LumenPlayer.audio"; ValueData: ""; Flags: uninsdeletevalue
Root: HKCU; Subkey: "Software\Classes\.wv\OpenWithProgids"; ValueType: string; ValueName: "LumenPlayer.audio"; ValueData: ""; Flags: uninsdeletevalue
Root: HKCU; Subkey: "Software\Classes\.mpc\OpenWithProgids"; ValueType: string; ValueName: "LumenPlayer.audio"; ValueData: ""; Flags: uninsdeletevalue

[Code]
var
  ShortcutsPage: TInputOptionWizardPage;

function CmdLineHas(const Flag: string): Boolean;
begin
  Result := Pos(Uppercase(Flag), Uppercase(GetCmdTail)) > 0;
end;

procedure InitializeWizard;
begin
  ShortcutsPage := CreateInputOptionPage(
    wpSelectDir,
    ExpandConstant('{cm:ShortcutsTitle}'),
    ExpandConstant('{cm:ShortcutsSubtitle}'),
    ExpandConstant('{cm:ShortcutsDesc}'),
    False, False);
  ShortcutsPage.Add(ExpandConstant('{cm:DesktopIcon}'));
  ShortcutsPage.Add(ExpandConstant('{cm:StartMenuIcon}'));
  { marcados por padrão; /NODESKTOPICON e /NOSTARTMENUICON desmarcam }
  ShortcutsPage.Values[0] := not CmdLineHas('/NODESKTOPICON');
  ShortcutsPage.Values[1] := not CmdLineHas('/NOSTARTMENUICON');
end;

function WantsDesktopIcon: Boolean;
begin
  Result := ShortcutsPage.Values[0];
end;

function WantsStartMenuIcon: Boolean;
begin
  Result := ShortcutsPage.Values[1];
end;
