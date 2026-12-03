import { productCopy } from "./productCopy";

export type LocaleCode =
  | "en"
  | "zh-Hans"
  | "zh-Hant"
  | "ja"
  | "ko"
  | "de"
  | "fr"
  | "es"
  | "pt"
  | "it"
  | "nl"
  | "da"
  | "fi"
  | "sv"
  | "pl"
  | "uk"
  | "id"
  | "th"
  | "vi";

export type LocaleInfo = {
  code: LocaleCode;
  label: string;
  short: string;
};

export const SUPPORTED_LOCALES: LocaleInfo[] = [
  { code: "en", label: "English", short: "EN" },
  { code: "zh-Hans", label: "简体中文", short: "简" },
  { code: "zh-Hant", label: "繁體中文", short: "繁" },
  { code: "ja", label: "日本語", short: "JA" },
  { code: "ko", label: "한국어", short: "KO" },
  { code: "de", label: "Deutsch", short: "DE" },
  { code: "fr", label: "Français", short: "FR" },
  { code: "es", label: "Español", short: "ES" },
  { code: "pt", label: "Português", short: "PT" },
  { code: "it", label: "Italiano", short: "IT" },
  { code: "nl", label: "Nederlands", short: "NL" },
  { code: "da", label: "Dansk", short: "DA" },
  { code: "fi", label: "Suomi", short: "FI" },
  { code: "sv", label: "Svenska", short: "SV" },
  { code: "pl", label: "Polski", short: "PL" },
  { code: "uk", label: "Українська", short: "UK" },
  { code: "id", label: "Bahasa Indonesia", short: "ID" },
  { code: "th", label: "ไทย", short: "TH" },
  { code: "vi", label: "Tiếng Việt", short: "VI" },
];

export type TranslationStrings = Record<keyof typeof productCopy, string> & {
  selectZipLabel: string;
  dropZonePrompt: string;
  statsSummary: string;
  statsDays: string;
  statsStays: string;
  statsMoves: string;
  statsPois: string;
  handoffTitle: string;
  handoffStep1: string;
  handoffStep2: string;
  handoffStep3: string;
  rangeReplaceNotice: string;
};

const enTranslations: TranslationStrings = {
  ...productCopy,
  selectZipLabel: "or select a .zip or .json file",
  dropZonePrompt: "Drop backup folder, .zip, or .json here",
  statsSummary: "Timeline summary",
  statsDays: "days",
  statsStays: "stays",
  statsMoves: "trips",
  statsPois: "places",
  handoffTitle: "How to import into Path on iPhone",
  handoffStep1: "Transfer the .db file to your iPhone via AirDrop or iCloud Drive.",
  handoffStep2: "Open Path on your iPhone, then go to Settings → Data Management → Backup & Restore → Import Data.",
  handoffStep3: "Select the database file to start importing your timeline.",
  rangeReplaceNotice:
    "Importing replaces the timeline Path recorded on your iPhone for {range}. If you used Path during these dates, export a backup in Path first.",
};

const zhHansTranslations: TranslationStrings = {
  appName: "Path Import",
  githubRepoLabel: "在 GitHub 查看源码",
  githubRepoHref: productCopy.githubRepoHref,
  navHomeLabel: "Path Import 首页",
  heroTitle: "在本地转换 Google 时间轴、Arc 与 Moves 备份",
  heroBody: "选择备份文件夹、ZIP 压缩包或 JSON 文件。Path Import 完全在本地生成数据库文件。",
  selectFolderLabel: "选择备份文件夹",
  selectZipLabel: "或选择 .zip / .json 文件",
  dropZonePrompt: "将备份文件夹、.zip 或 .json 拖拽至此处",
  workingStep: "第 2 步，共 3 步",
  workingTitle: "正在转换数据",
  workingBody: "Path Import 正在解析文件、消除时序重叠并准备数据库。",
  workingFallback: "正在准备文件",
  cancelLabel: "取消转换",
  cancelConfirm: "确定要取消本次转换吗？所有已处理进度将被丢弃。",
  completeStep: "第 3 步，共 3 步",
  completeTitle: "导入文件已准备就绪",
  completeSavedBody:
    "导入数据库已保存在所选文件夹中。在 iPhone 上打开 Path，进入【设置】→【数据管理】→【备份与恢复】→【导入数据】。",
  completeDownloadBody:
    "导入数据库已自动下载。在 iPhone 上打开 Path，进入【设置】→【数据管理】→【备份与恢复】→【导入数据】。",
  savedStatus: "已保存至磁盘",
  downloadAgainLabel: "再次下载",
  chooseAnotherLabel: "选择其他备份",
  errorTitle: "未能识别该备份内容",
  errorFallback: "请选取包含 Google 时间轴（JSON/ZIP）、Arc Export、Arc Previous Backups 或 Moves 数据的文件或文件夹。",
  errorUnknownTitle: "发生错误",
  privacyStatement:
    "Path Import 为纯离线运行设计：您选取的所有文件均在当前设备本地读取与转换，绝不进行任何数据上传。页面加载完成后，您可以断开网络继续使用。",
  statsSummary: "时间线数据概览",
  statsDays: "天",
  statsStays: "次停留",
  statsMoves: "段行程",
  statsPois: "个地点",
  handoffTitle: "如何导入至 iPhone 上的 Path",
  handoffStep1: "通过隔空投送（AirDrop）或存储至 iCloud 云盘将 .db 文件发送至 iPhone。",
  handoffStep2: "在 iPhone 上打开 Path，进入【设置】→【数据管理】→【备份与恢复】→【导入数据】。",
  handoffStep3: "选取该数据库文件，即可开始导入你的历史数据。",
  rangeReplaceNotice:
    "导入会替换 Path 在 iPhone 上记录的 {range} 这段时间线。如果你在这段时间也用 Path 记录过，请先在 Path 中导出备份。",
};

const zhHantTranslations: TranslationStrings = {
  appName: "Path Import",
  githubRepoLabel: "在 GitHub 檢視原始碼",
  githubRepoHref: productCopy.githubRepoHref,
  navHomeLabel: "Path Import 首頁",
  heroTitle: "在本機轉換 Google 時間軸、Arc 與 Moves 備份",
  heroBody: "選取備份資料夾、ZIP 壓縮檔或 JSON 檔案。Path Import 完全在本機產生資料庫檔案。",
  selectFolderLabel: "選取備份資料夾",
  selectZipLabel: "或選取 .zip / .json 檔案",
  dropZonePrompt: "將備份資料夾、.zip 或 .json 拖放至此處",
  workingStep: "第 2 步，共 3 步",
  workingTitle: "正在轉換資料",
  workingBody: "Path Import 正在解析檔案、消除時序重疊並準備資料庫。",
  workingFallback: "正在準備檔案",
  cancelLabel: "取消轉換",
  cancelConfirm: "確定要取消本次轉換嗎？所有已處理進度將被放棄。",
  completeStep: "第 3 步，共 3 步",
  completeTitle: "匯入檔案已準備就緒",
  completeSavedBody:
    "匯入資料庫已直接儲存在所選資料夾中。在 iPhone 上打開 Path，前往【設定】→【資料管理】→【備份與還原】→【匯入資料】。",
  completeDownloadBody:
    "匯入資料庫已自動下載。在 iPhone 上打開 Path，前往【設定】→【資料管理】→【備份與還原】→【匯入資料】。",
  savedStatus: "已儲存至磁碟",
  downloadAgainLabel: "再次下載",
  chooseAnotherLabel: "選取其他備份",
  errorTitle: "未能識別該備份內容",
  errorFallback: "請選取包含 Google 時間軸（JSON/ZIP）、Arc Export、Arc Previous Backups 或 Moves 資料的檔案或資料夾。",
  errorUnknownTitle: "發生錯誤",
  privacyStatement:
    "Path Import 為純離線運作設計：您選取的所有檔案均在目前裝置本機讀取與轉換，絕無任何資料上傳。頁面載入完成後，您可以中斷網路連線繼續使用。",
  statsSummary: "時間軸資料概覽",
  statsDays: "天",
  statsStays: "次停留",
  statsMoves: "段行程",
  statsPois: "個地點",
  handoffTitle: "如何匯入至 iPhone 上的 Path",
  handoffStep1: "透過隔空投送（AirDrop）或儲存至 iCloud 雲碟將 .db 檔案傳送至 iPhone。",
  handoffStep2: "在 iPhone 上開啟 Path，進入【設定】→【資料管理】→【備份與還原】→【匯入資料】。",
  handoffStep3: "選取該資料庫檔案，即可開始匯入你的歷史資料。",
  rangeReplaceNotice:
    "匯入會取代 Path 在 iPhone 上記錄的 {range} 這段時間軸。如果你在這段時間也用 Path 記錄過，請先在 Path 中匯出備份。",
};

const jaTranslations: TranslationStrings = {
  appName: "Path Import",
  githubRepoLabel: "GitHubでソースコードを見る",
  githubRepoHref: productCopy.githubRepoHref,
  navHomeLabel: "Path Import ホーム",
  heroTitle: "Google タイムライン・Arc・Moves の履歴を端末内で変換",
  heroBody:
    "バックアップフォルダ、ZIP、または JSON ファイルを選択してください。Path Import が端末内でデータベースを作成します。",
  selectFolderLabel: "バックアップフォルダを選択",
  selectZipLabel: "または .zip / .json ファイルを選択",
  dropZonePrompt: "フォルダ、.zip、または .json をここにドロップ",
  workingStep: "ステップ 2 / 3",
  workingTitle: "データを変換中",
  workingBody: "ファイルの読み込み、タイムラインの重複調整、データベースの構築を行っています。",
  workingFallback: "ファイルを準備中",
  cancelLabel: "変換をキャンセル",
  cancelConfirm: "変換をキャンセルしますか？これまでの進捗は破棄されます。",
  completeStep: "ステップ 3 / 3",
  completeTitle: "インポートファイルの準備が完了しました",
  completeSavedBody:
    "変換されたデータベースを選択したフォルダに保存しました。iPhoneでPathを開き、【設定】→【データ管理】→【バックアップと復元】→【データを読み込む】からインポートしてください。",
  completeDownloadBody:
    "データベースが自動的にダウンロードされました。iPhoneでPathを開き、【設定】→【データ管理】→【バックアップと復元】→【データを読み込む】からインポートしてください。",
  savedStatus: "ディスクに保存完了",
  downloadAgainLabel: "もう一度ダウンロード",
  chooseAnotherLabel: "別のバックアップを選択",
  errorTitle: "バックアップを認識できませんでした",
  errorFallback:
    "Google タイムライン（JSON/ZIP）、Arc Export、Arc Previous Backups、または Moves データを含むファイルかフォルダを選択してください。",
  errorUnknownTitle: "エラーが発生しました",
  privacyStatement:
    "Path Importは完全オフラインで動作します。選択したデータはすべてお使いの端末内でのみ読み込み・変換され、サーバーへの送信は一切行われません。",
  statsSummary: "タイムライン概要",
  statsDays: "日",
  statsStays: "箇所の滞在",
  statsMoves: "回の移動",
  statsPois: "箇所のスポット",
  handoffTitle: "iPhoneのPathへインポートする手順",
  handoffStep1: ".dbファイルをAirDropまたはiCloud DriveでiPhoneに転送します。",
  handoffStep2: "iPhoneでPathを開き、【設定】→【データ管理】→【バックアップと復元】→【データを読み込む】へ進みます。",
  handoffStep3: "該当のデータベースファイルを選択して、データのインポートを開始します。",
  rangeReplaceNotice:
    "インポートすると、iPhone の Path に記録された {range} のタイムラインが置き換えられます。この期間に Path も使用していた場合は、先に Path でバックアップを書き出してください。",
};

const koTranslations: TranslationStrings = {
  appName: "Path Import",
  githubRepoLabel: "GitHub에서 소스 코드 보기",
  githubRepoHref: productCopy.githubRepoHref,
  navHomeLabel: "Path Import 홈",
  heroTitle: "Google 타임라인·Arc·Moves 백업을 기기 내에서 로컬 변환",
  heroBody: "백업 폴더, ZIP 또는 JSON 파일을 선택하세요. Path Import가 기기 내에서 로컬 데이터베이스를 생성합니다.",
  selectFolderLabel: "백업 폴더 선택",
  selectZipLabel: "또는 .zip / .json 파일 선택",
  dropZonePrompt: "백업 폴더, .zip 또는 .json을 여기에 드롭하세요",
  workingStep: "3단계 중 2단계",
  workingTitle: "데이터 변환 중",
  workingBody: "Path Import가 파일을 읽고, 겹치는 타임라인을 정리하여 데이터베이스를 준비 중입니다.",
  workingFallback: "파일 준비 중",
  cancelLabel: "변환 취소",
  cancelConfirm: "변환을 취소하시겠습니까? 진행 상황이 삭제됩니다.",
  completeStep: "3단계 중 3단계",
  completeTitle: "가져오기 파일 준비 완료",
  completeSavedBody:
    "변환된 데이터베이스가 선택한 폴더에 저장되었습니다. iPhone에서 Path 앱을 열고 [설정] → [데이터 관리] → [백업 및 복원] → [데이터 가져오기]로 이동하세요.",
  completeDownloadBody:
    "변환된 데이터베이스가 자동으로 다운로드되었습니다. iPhone에서 Path 앱을 열고 [설정] → [데이터 관리] → [백업 및 복원] → [데이터 가져오기]로 이동하세요.",
  savedStatus: "디스크에 저장됨",
  downloadAgainLabel: "다시 다운로드",
  chooseAnotherLabel: "다른 백업 선택",
  errorTitle: "백업 데이터를 인식할 수 없습니다",
  errorFallback:
    "Google 타임라인(JSON/ZIP), Arc Export, Arc Previous Backups 또는 Moves 데이터가 포함된 폴더나 파일을 선택하세요.",
  errorUnknownTitle: "오류가 발생했습니다",
  privacyStatement:
    "Path Import는 완벽한 오프라인 작동을 위해 설계되었습니다. 선택한 모든 데이터는 기기 로컬에서만 변환되며 서버로 전송되지 않습니다.",
  statsSummary: "타임라인 요약",
  statsDays: "일",
  statsStays: "회 체류",
  statsMoves: "개 이동",
  statsPois: "개 장소",
  handoffTitle: "iPhone Path 앱으로 가져오는 방법",
  handoffStep1: "AirDrop 또는 iCloud Drive를 통해 .db 파일을 iPhone으로 전송합니다.",
  handoffStep2: "iPhone에서 Path 앱을 열고 [설정] → [데이터 관리] → [백업 및 복원] → [데이터 가져오기]로 이동합니다.",
  handoffStep3: "해당 데이터베이스 파일을 선택하여 데이터 가져오기를 시작합니다.",
  rangeReplaceNotice:
    "가져오기를 하면 iPhone의 Path에 기록된 {range} 기간의 타임라인이 대체됩니다. 이 기간에 Path도 사용했다면 먼저 Path에서 백업을 내보내세요.",
};

const deTranslations: TranslationStrings = {
  appName: "Path Import",
  githubRepoLabel: "Quellcode auf GitHub ansehen",
  githubRepoHref: productCopy.githubRepoHref,
  navHomeLabel: "Path Import Startseite",
  heroTitle: "Google-Zeitachse, Arc- und Moves-Backups lokal konvertieren",
  heroBody:
    "Wählen Sie einen Backup-Ordner, eine ZIP- oder eine JSON-Datei. Path Import erstellt die Datenbank direkt im Browser.",
  selectFolderLabel: "Backup-Ordner wählen",
  selectZipLabel: "oder .zip- / .json-Datei wählen",
  dropZonePrompt: "Backup-Ordner, .zip oder .json hier ablegen",
  workingStep: "Schritt 2 von 3",
  workingTitle: "Daten werden konvertiert",
  workingBody: "Path Import liest Dateien, löst Überschneidungen auf und bereitet Ihre Datenbank vor.",
  workingFallback: "Dateien werden vorbereitet",
  cancelLabel: "Konvertierung abbrechen",
  cancelConfirm: "Konvertierung wirklich abbrechen? Der bisherige Fortschritt geht verloren.",
  completeStep: "Schritt 3 von 3",
  completeTitle: "Import-Datei bereit",
  completeSavedBody:
    "Ihre Datenbank wurde im ausgewählten Ordner gespeichert. Öffnen Sie Path auf dem iPhone und gehen Sie zu Einstellungen → Datenverwaltung → Sichern und Wiederherstellen → Daten importieren.",
  completeDownloadBody:
    "Ihre Datenbank wurde automatisch heruntergeladen. Öffnen Sie Path auf dem iPhone und gehen Sie zu Einstellungen → Datenverwaltung → Sichern und Wiederherstellen → Daten importieren.",
  savedStatus: "Auf Festplatte gespeichert",
  downloadAgainLabel: "Erneut herunterladen",
  chooseAnotherLabel: "Anderes Backup wählen",
  errorTitle: "Backup wurde nicht erkannt",
  errorFallback:
    "Wählen Sie einen Ordner, ein .zip-Archiv oder eine .json-Datei mit Daten aus Google-Zeitachse, Arc Export, Arc Previous Backups oder Moves.",
  errorUnknownTitle: "Etwas ist schiefgelaufen",
  privacyStatement:
    "Path Import arbeitet vollständig offline: Alle gewählten Daten werden auf diesem Gerät verarbeitet, ohne Uploads.",
  statsSummary: "Timeline-Übersicht",
  statsDays: "Tage",
  statsStays: "Aufenthalte",
  statsMoves: "Fahrten & Wege",
  statsPois: "Orte",
  handoffTitle: "So importieren Sie in Path auf dem iPhone",
  handoffStep1: "Übertragen Sie die .db-Datei via AirDrop oder iCloud Drive auf Ihr iPhone.",
  handoffStep2:
    "Öffnen Sie Path auf dem iPhone und gehen Sie zu Einstellungen → Datenverwaltung → Sichern und Wiederherstellen → Daten importieren.",
  handoffStep3: "Wählen Sie die Datenbankdatei aus, um den Datenimport zu starten.",
  rangeReplaceNotice:
    "Der Import ersetzt die Zeitleiste, die Path auf Ihrem iPhone für {range} aufgezeichnet hat. Wenn Sie Path in diesem Zeitraum genutzt haben, exportieren Sie zuerst ein Backup in Path.",
};

const frTranslations: TranslationStrings = {
  appName: "Path Import",
  githubRepoLabel: "Voir le code sur GitHub",
  githubRepoHref: productCopy.githubRepoHref,
  navHomeLabel: "Accueil Path Import",
  heroTitle: "Convertissez Google Maps Timeline, Arc et Moves localement",
  heroBody:
    "Sélectionnez un dossier, une archive ZIP ou un fichier JSON. Path Import crée votre base de données localement.",
  selectFolderLabel: "Sélectionner un dossier",
  selectZipLabel: "ou sélectionner un fichier .zip ou .json",
  dropZonePrompt: "Déposez votre dossier, .zip ou .json ici",
  workingStep: "Étape 2 sur 3",
  workingTitle: "Conversion des données",
  workingBody: "Path Import lit vos fichiers, résout les chevauchements et prépare votre base de données.",
  workingFallback: "Préparation des fichiers",
  cancelLabel: "Annuler la conversion",
  cancelConfirm: "Annuler cette conversion ? Toute progression sera perdue.",
  completeStep: "Étape 3 sur 3",
  completeTitle: "Fichier d'import prêt",
  completeSavedBody:
    "Votre base de données a été enregistrée dans le dossier choisi. Ouvrez Path sur iPhone et accédez à Réglages → Gestion des données → Sauvegarde et restauration → Importer des données.",
  completeDownloadBody:
    "Votre base de données a été téléchargée automatiquement. Ouvrez Path sur iPhone et accédez à Réglages → Gestion des données → Sauvegarde et restauration → Importer des données.",
  savedStatus: "Enregistré sur le disque",
  downloadAgainLabel: "Télécharger à nouveau",
  chooseAnotherLabel: "Choisir une autre sauvegarde",
  errorTitle: "Sauvegarde non reconnue",
  errorFallback:
    "Choisissez un dossier, un .zip ou un .json contenant Google Maps Timeline, Arc Export, Arc Previous Backups ou Moves.",
  errorUnknownTitle: "Une erreur est survenue",
  privacyStatement:
    "Path Import fonctionne entièrement hors-ligne : toutes vos données restent sur votre appareil sans aucun transfert réseau.",
  statsSummary: "Résumé de la chronologie",
  statsDays: "jours",
  statsStays: "séjours",
  statsMoves: "trajets",
  statsPois: "lieux",
  handoffTitle: "Comment importer dans Path sur iPhone",
  handoffStep1: "Transférez le fichier .db sur votre iPhone via AirDrop ou iCloud Drive.",
  handoffStep2:
    "Ouvrez Path sur iPhone, puis allez dans Réglages → Gestion des données → Sauvegarde et restauration → Importer des données.",
  handoffStep3: "Sélectionnez le fichier de base de données pour lancer l'importation.",
  rangeReplaceNotice:
    "L'importation remplace la chronologie enregistrée par Path sur votre iPhone pour {range}. Si vous avez utilisé Path pendant cette période, exportez d'abord une sauvegarde dans Path.",
};

const esTranslations: TranslationStrings = {
  appName: "Path Import",
  githubRepoLabel: "Ver código en GitHub",
  githubRepoHref: productCopy.githubRepoHref,
  navHomeLabel: "Inicio Path Import",
  heroTitle: "Convierte copias de Google Timeline, Arc y Moves localmente",
  heroBody: "Selecciona una carpeta, archivo ZIP o JSON. Path Import crea la base de datos localmente.",
  selectFolderLabel: "Seleccionar carpeta de respaldo",
  selectZipLabel: "o seleccionar archivo .zip o .json",
  dropZonePrompt: "Arrastra la carpeta, .zip o .json aquí",
  workingStep: "Paso 2 de 3",
  workingTitle: "Convirtiendo datos",
  workingBody: "Path Import está leyendo los archivos y preparando tu base de datos.",
  workingFallback: "Preparando archivos",
  cancelLabel: "Cancelar conversión",
  cancelConfirm: "¿Deseas cancelar la conversión? El progreso se descartará.",
  completeStep: "Paso 3 de 3",
  completeTitle: "Archivo listo para importar",
  completeSavedBody:
    "Tu base de datos se guardó en la carpeta seleccionada. Abre Path en tu iPhone y ve a Ajustes → Gestión de datos → Copia de seguridad y restauración → Importar datos.",
  completeDownloadBody:
    "Tu base de datos se descargó automáticamente. Abre Path en tu iPhone y ve a Ajustes → Gestión de datos → Copia de seguridad y restauración → Importar datos.",
  savedStatus: "Guardado en disco",
  downloadAgainLabel: "Descargar de nuevo",
  chooseAnotherLabel: "Elegir otra copia",
  errorTitle: "Esta carpeta no fue reconocida",
  errorFallback: "Elige la carpeta o archivo ZIP con datos de Arc Export, Arc Previous Backups o Moves.",
  errorUnknownTitle: "Ocurrió un error",
  privacyStatement:
    "Path Import está diseñado para funcionar sin conexión: todo se procesa en tu dispositivo sin subirse a ningún servidor.",
  statsSummary: "Resumen de la cronología",
  statsDays: "días",
  statsStays: "estancias",
  statsMoves: "desplazamientos",
  statsPois: "lugares",
  handoffTitle: "Cómo importar en Path en tu iPhone",
  handoffStep1: "Transfiere el archivo .db a tu iPhone mediante AirDrop o iCloud Drive.",
  handoffStep2:
    "Abre Path en tu iPhone y ve a Ajustes → Gestión de datos → Copia de seguridad y restauración → Importar datos.",
  handoffStep3: "Selecciona el archivo de base de datos para comenzar a importar.",
  rangeReplaceNotice:
    "La importación reemplaza la cronología que Path registró en tu iPhone para {range}. Si usaste Path durante estas fechas, exporta primero una copia de seguridad en Path.",
};

const allTranslations: Record<LocaleCode, TranslationStrings> = {
  en: enTranslations,
  "zh-Hans": zhHansTranslations,
  "zh-Hant": zhHantTranslations,
  ja: jaTranslations,
  ko: koTranslations,
  de: deTranslations,
  fr: frTranslations,
  es: esTranslations,
  pt: {
    ...enTranslations,
    heroTitle: "Converta backups do Google Timeline, Arc e Moves localmente",
    heroBody: "Selecione uma pasta de backup, arquivo ZIP ou JSON. O Path Import gera a base de dados no dispositivo.",
    selectFolderLabel: "Selecionar pasta de backup",
    selectZipLabel: "ou selecionar arquivo .zip ou .json",
    dropZonePrompt: "Arraste a pasta, .zip ou .json para cá",
    workingTitle: "Convertendo dados",
    cancelLabel: "Cancelar conversão",
    completeTitle: "Arquivo de importação pronto",
    completeSavedBody:
      "Seu banco de dados de importação foi salvo na pasta selecionada. Abra o Path no iPhone e vá em Ajustes → Gerenciamento de Dados → Backup e Restauração → Importar Dados.",
    completeDownloadBody:
      "Seu banco de dados de importação foi baixado automaticamente. Abra o Path no iPhone e vá em Ajustes → Gerenciamento de Dados → Backup e Restauração → Importar Dados.",
    savedStatus: "Salvo no disco",
    downloadAgainLabel: "Baixar novamente",
    chooseAnotherLabel: "Escolher outro backup",
    statsSummary: "Resumo da Linha do Tempo",
    statsDays: "dias",
    statsStays: "paradas",
    statsMoves: "deslocamentos",
    statsPois: "locais",
    handoffTitle: "Como importar no Path no iPhone",
    handoffStep1: "Envie o arquivo .db para seu iPhone via AirDrop ou iCloud Drive.",
    handoffStep2:
      "Abra o Path no iPhone e acesse Ajustes → Gerenciamento de Dados → Backup e Restauração → Importar Dados.",
    handoffStep3: "Selecione o arquivo do banco de dados para iniciar a importação.",
    rangeReplaceNotice:
      "A importação substitui a linha do tempo que o Path registrou no seu iPhone para {range}. Se você usou o Path nessas datas, exporte antes um backup no Path.",
    privacyStatement:
      "O Path Import foi projetado para funcionar offline: todos os arquivos selecionados são lidos e convertidos localmente neste dispositivo, sem nenhum envio de dados. Depois que a página carregar, você pode desconectar da internet.",
  },
  it: {
    ...enTranslations,
    heroTitle: "Converti Google Timeline, Arc e Moves localmente",
    heroBody: "Seleziona una cartella, un file ZIP o JSON. Path Import crea il database direttamente sul dispositivo.",
    selectFolderLabel: "Seleziona cartella di backup",
    selectZipLabel: "oppure seleziona file .zip o .json",
    dropZonePrompt: "Trascina qui la cartella, .zip o .json",
    workingTitle: "Conversione dei dati in corso",
    cancelLabel: "Annulla conversione",
    completeTitle: "File pronto per l'importazione",
    completeSavedBody:
      "Il database di importazione è stato salvato nella cartella selezionata. Apri Path su iPhone e vai su Impostazioni → Gestione dati → Backup e ripristino → Importa dati.",
    completeDownloadBody:
      "Il database di importazione è stato scaricato automaticamente. Apri Path su iPhone e vai su Impostazioni → Gestione dati → Backup e ripristino → Importa dati.",
    savedStatus: "Salvato su disco",
    downloadAgainLabel: "Scarica di nuovo",
    chooseAnotherLabel: "Scegli un altro backup",
    statsSummary: "Riepilogo cronologia",
    statsDays: "giorni",
    statsStays: "soste",
    statsMoves: "spostamenti",
    statsPois: "luoghi",
    handoffTitle: "Come importare in Path su iPhone",
    handoffStep1: "Trasferisci il file .db sul tuo iPhone tramite AirDrop o iCloud Drive.",
    handoffStep2: "Apri Path su iPhone, vai in Impostazioni → Gestione dati → Backup e ripristino → Importa dati.",
    handoffStep3: "Seleziona il file del database per avviare l'importazione.",
    rangeReplaceNotice:
      "L'importazione sostituisce la cronologia registrata da Path sul tuo iPhone per {range}. Se hai usato Path in queste date, esporta prima un backup in Path.",
    privacyStatement:
      "Path Import è progettato per funzionare offline: tutti i file selezionati vengono letti e convertiti interamente su questo dispositivo, senza alcun caricamento. Una volta caricata la pagina, puoi disconnetterti da Internet.",
  },
  nl: {
    ...enTranslations,
    heroTitle: "Converteer Google Timeline-, Arc- en Moves-backups lokaal",
    heroBody: "Selecteer een backupmap, zip- of json-bestand. Path Import maakt lokaal een databasebestand aan.",
    selectFolderLabel: "Selecteer backupmap",
    selectZipLabel: "of kies een .zip- of .json-bestand",
    dropZonePrompt: "Sleep backupmap, .zip of .json hierheen",
    workingTitle: "Gegevens converteren",
    cancelLabel: "Conversie annuleren",
    completeTitle: "Importbestand gereed",
    completeSavedBody:
      "Je importdatabase is opgeslagen in de geselecteerde map. Open Path op je iPhone en ga naar Instellingen → Gegevensbeheer → Back-up en herstel → Importeer gegevens.",
    completeDownloadBody:
      "Je importdatabase is automatisch gedownload. Open Path op je iPhone en ga naar Instellingen → Gegevensbeheer → Back-up en herstel → Importeer gegevens.",
    savedStatus: "Opgeslagen op schijf",
    downloadAgainLabel: "Opnieuw downloaden",
    chooseAnotherLabel: "Kies andere backup",
    statsSummary: "Tijdlijnoverzicht",
    statsDays: "dagen",
    statsStays: "verblijven",
    statsMoves: "ritten & wandelingen",
    statsPois: "plekken",
    handoffTitle: "Zo importeer je in Path op de iPhone",
    handoffStep1: "Stuur het .db-bestand naar je iPhone via AirDrop of iCloud Drive.",
    handoffStep2:
      "Open Path op je iPhone en ga naar Instellingen → Gegevensbeheer → Back-up en herstel → Importeer gegevens.",
    handoffStep3: "Selecteer het databasebestand om de import te starten.",
    rangeReplaceNotice:
      "Importeren vervangt de tijdlijn die Path op je iPhone heeft vastgelegd voor {range}. Heb je Path in deze periode gebruikt, exporteer dan eerst een back-up in Path.",
    privacyStatement:
      "Path Import is ontworpen om offline te werken: alle geselecteerde bestanden worden volledig lokaal op dit apparaat gelezen en geconverteerd, zonder uploads. Zodra de pagina is geladen, kun je de internetverbinding verbreken.",
  },
  da: {
    ...enTranslations,
    selectFolderLabel: "Vælg backup-mappe",
    selectZipLabel: "eller vælg .zip- / .json-fil",
    completeSavedBody:
      "Din importdatabase blev gemt i den valgte mappe. Åbn Path på din iPhone, og gå til Indstillinger → Datahåndtering → Sikkerhedskopiering og gendannelse → Importer data.",
    completeDownloadBody:
      "Din importdatabase blev downloadet automatisk. Åbn Path på din iPhone, og gå til Indstillinger → Datahåndtering → Sikkerhedskopiering og gendannelse → Importer data.",
    handoffTitle: "Sådan importerer du til Path på iPhone",
    handoffStep1: "Overfør .db-filen til din iPhone via AirDrop eller iCloud Drive.",
    handoffStep2:
      "Åbn Path på din iPhone, og gå til Indstillinger → Datahåndtering → Sikkerhedskopiering og gendannelse → Importer data.",
    handoffStep3: "Vælg databasefilen for at starte importen.",
    rangeReplaceNotice:
      "Importen erstatter den tidslinje, Path har registreret på din iPhone for {range}. Hvis du brugte Path i denne periode, skal du først eksportere en sikkerhedskopi i Path.",
    privacyStatement:
      "Path Import er designet til at fungere offline: alle valgte filer læses og konverteres udelukkende lokalt på denne enhed uden upload. Når siden er indlæst, kan du afbryde internetforbindelsen.",
  },
  fi: {
    ...enTranslations,
    selectFolderLabel: "Valitse varmuuskopiokansio",
    selectZipLabel: "tai valitse .zip- / .json-tiedosto",
    completeSavedBody:
      "Tuontitietokanta tallennettiin valittuun kansioon. Avaa Path iPhonessa ja siirry kohtaan Asetukset → Tiedonhallinta → Varmuuskopiointi ja palautus → Tuo tiedot.",
    completeDownloadBody:
      "Tuontitietokanta ladattiin automaattisesti. Avaa Path iPhonessa ja siirry kohtaan Asetukset → Tiedonhallinta → Varmuuskopiointi ja palautus → Tuo tiedot.",
    handoffTitle: "Näin tuot tiedot Path-sovellukseen iPhonessa",
    handoffStep1: "Siirrä .db-tiedosto iPhoneesi AirDropin tai iCloud Driven kautta.",
    handoffStep2:
      "Avaa Path iPhonessasi ja siirry kohtaan Asetukset → Tiedonhallinta → Varmuuskopiointi ja palautus → Tuo tiedot.",
    handoffStep3: "Valitse tietokantatiedosto aloittaaksesi tuonnin.",
    rangeReplaceNotice:
      "Tuonti korvaa aikajanan, jonka Path on tallentanut iPhoneesi ajalta {range}. Jos käytit Pathia tänä aikana, vie ensin varmuuskopio Pathista.",
    privacyStatement:
      "Path Import on suunniteltu toimimaan offline-tilassa: kaikki valitut tiedostot luetaan ja muunnetaan täysin paikallisesti tällä laitteella ilman tiedonsiirtoa verkkoon. Kun sivu on ladattu, voit katkaista internetyhteyden.",
  },
  sv: {
    ...enTranslations,
    selectFolderLabel: "Välj backupmapp",
    selectZipLabel: "eller välj .zip- / .json-fil",
    completeSavedBody:
      "Din importdatabas sparades i den valda mappen. Öppna Path på din iPhone och gå till Inställningar → Datahantering → Säkerhetskopiera och återställ → Importera data.",
    completeDownloadBody:
      "Din importdatabas laddades ned automatiskt. Öppna Path på din iPhone och gå till Inställningar → Datahantering → Säkerhetskopiera och återställ → Importera data.",
    handoffTitle: "Så här importerar du till Path på iPhone",
    handoffStep1: "Överför .db-filen till din iPhone via AirDrop eller iCloud Drive.",
    handoffStep2:
      "Öppna Path på din iPhone och gå till Inställningar → Datahantering → Säkerhetskopiera och återställ → Importera data.",
    handoffStep3: "Välj databasfilen för att starta importen.",
    rangeReplaceNotice:
      "Importen ersätter tidslinjen som Path har registrerat på din iPhone för {range}. Om du använde Path under dessa datum, exportera först en säkerhetskopia i Path.",
    privacyStatement:
      "Path Import är utformat för att fungera offline: alla valda filer läses och konverteras helt lokalt på denna enhet, utan uppladdningar. När sidan har laddats kan du koppla från internet.",
  },
  pl: {
    ...enTranslations,
    selectFolderLabel: "Wybierz folder kopii zapasowej",
    selectZipLabel: "lub wybierz plik .zip / .json",
    completeSavedBody:
      "Baza danych importu została zapisana w wybranym folderze. Otwórz Path na iPhonie i przejdź do Ustawienia → Zarządzanie danymi → Kopia zapasowa i przywracanie → Importuj dane.",
    completeDownloadBody:
      "Baza danych importu została pobrana automatycznie. Otwórz Path na iPhonie i przejdź do Ustawienia → Zarządzanie danymi → Kopia zapasowa i przywracanie → Importuj dane.",
    handoffTitle: "Jak zaimportować dane do Path na iPhonie",
    handoffStep1: "Prześlij plik .db na swojego iPhone'a przez AirDrop lub iCloud Drive.",
    handoffStep2:
      "Otwórz Path na iPhonie i przejdź do Ustawienia → Zarządzanie danymi → Kopia zapasowa i przywracanie → Importuj dane.",
    handoffStep3: "Wybierz plik bazy danych, aby rozpocząć import.",
    rangeReplaceNotice:
      "Import zastępuje oś czasu zapisaną przez Path na iPhonie w okresie {range}. Jeśli w tym czasie używano Path, najpierw wyeksportuj kopię zapasową w Path.",
    privacyStatement:
      "Path Import został zaprojektowany do pracy w trybie offline: wszystkie wybrane pliki są odczytywane i konwertowane w całości lokalnie na tym urządzeniu, bez wysyłania danych. Po załadowaniu strony możesz odłączyć się od internetu.",
  },
  uk: {
    ...enTranslations,
    selectFolderLabel: "Вибрати папку резервної копії",
    selectZipLabel: "або вибрати файл .zip / .json",
    completeSavedBody:
      "Базу даних імпорту збережено у вибраній папці. Відкрийте Path на iPhone і перейдіть у Параметри → Керування даними → Резервне копіювання та відновлення → Імпортувати дані.",
    completeDownloadBody:
      "Базу даних імпорту завантажено автоматично. Відкрийте Path на iPhone і перейдіть у Параметри → Керування даними → Резервне копіювання та відновлення → Імпортувати дані.",
    handoffTitle: "Як імпортувати в Path на iPhone",
    handoffStep1: "Передайте файл .db на свій iPhone через AirDrop або iCloud Drive.",
    handoffStep2:
      "Відкрийте Path на своєму iPhone і перейдіть у Параметри → Керування даними → Резервне копіювання та відновлення → Імпортувати дані.",
    handoffStep3: "Виберіть файл бази даних, щоб розпочати імпорт.",
    rangeReplaceNotice:
      "Імпорт замінить хронологію, яку Path записав на вашому iPhone за {range}. Якщо ви користувалися Path у цей період, спершу експортуйте резервну копію в Path.",
    privacyStatement:
      "Path Import створено для автономної роботи: усі вибрані файли читаються та конвертуються виключно локально на цьому пристрої без завантаження в мережу. Після завантаження сторінки ви можете відключити інтернет.",
  },
  id: {
    ...enTranslations,
    selectFolderLabel: "Pilih folder cadangan",
    selectZipLabel: "atau pilih file .zip / .json",
    completeSavedBody:
      "Database impor Anda telah disimpan di folder yang dipilih. Buka Path di iPhone dan buka Pengaturan → Manajemen Data → Cadangkan & Pulihkan → Impor Data.",
    completeDownloadBody:
      "Database impor Anda telah diunduh secara otomatis. Buka Path di iPhone dan buka Pengaturan → Manajemen Data → Cadangkan & Pulihkan → Impor Data.",
    handoffTitle: "Cara mengimpor ke Path di iPhone",
    handoffStep1: "Transfer file .db ke iPhone Anda melalui AirDrop atau iCloud Drive.",
    handoffStep2:
      "Buka Path di iPhone Anda, lalu buka Pengaturan → Manajemen Data → Cadangkan & Pulihkan → Impor Data.",
    handoffStep3: "Pilih file database untuk memulai proses impor.",
    rangeReplaceNotice:
      "Impor akan menggantikan linimasa yang direkam Path di iPhone Anda untuk {range}. Jika Anda menggunakan Path pada tanggal tersebut, ekspor cadangan di Path terlebih dahulu.",
    privacyStatement:
      "Path Import dirancang untuk bekerja secara offline: semua file yang Anda pilih dibaca dan dikonversi sepenuhnya di perangkat ini, tanpa unggahan apa pun. Setelah halaman dimuat, Anda dapat memutus koneksi internet.",
  },
  th: {
    ...enTranslations,
    selectFolderLabel: "เลือกโฟลเดอร์สำรองข้อมูล",
    selectZipLabel: "หรือเลือกไฟล์ .zip / .json",
    completeSavedBody:
      "ฐานข้อมูลการนำเข้าของคุณได้รับการบันทึกในโฟลเดอร์ที่เลือกแล้ว เปิด Path บน iPhone ของคุณ แล้วไปที่ การตั้งค่า → การจัดการข้อมูล → สำรองข้อมูลและกู้คืน → นำเข้าข้อมูล",
    completeDownloadBody:
      "ฐานข้อมูลการนำเข้าของคุณได้รับการดาวน์โหลดโดยอัตโนมัติแล้ว เปิด Path บน iPhone ของคุณ แล้วไปที่ การตั้งค่า → การจัดการข้อมูล → สำรองข้อมูลและกู้คืน → นำเข้าข้อมูล",
    handoffTitle: "วิธีนำเข้าข้อมูลไปยัง Path บน iPhone",
    handoffStep1: "ถ่ายโอนไฟล์ .db ไปยัง iPhone ของคุณผ่าน AirDrop หรือ iCloud Drive",
    handoffStep2: "เปิด Path บน iPhone ของคุณ แล้วไปที่ การตั้งค่า → การจัดการข้อมูล → สำรองข้อมูลและกู้คืน → นำเข้าข้อมูล",
    handoffStep3: "เลือกไฟล์ฐานข้อมูลเพื่อเริ่มนำเข้าข้อมูล",
    rangeReplaceNotice:
      "การนำเข้าจะแทนที่ไทม์ไลน์ที่ Path บันทึกไว้ใน iPhone ของคุณในช่วง {range} หากคุณใช้ Path ในช่วงวันที่ดังกล่าว โปรดส่งออกข้อมูลสำรองใน Path ก่อน",
    privacyStatement:
      "Path Import ได้รับการออกแบบให้ทำงานแบบออฟไลน์: ไฟล์ทั้งหมดที่คุณเลือกจะถูกอ่านและแปลงข้อมูลภายในอุปกรณ์นี้โดยสมบูรณ์ โดยไม่มีการอัปโหลดข้อมูลใดๆ เมื่อหน้าเว็บโหลดเสร็จแล้ว คุณสามารถตัดการเชื่อมต่ออินเทอร์เน็ตได้ทันที",
  },
  vi: {
    ...enTranslations,
    selectFolderLabel: "Chọn thư mục sao lưu",
    selectZipLabel: "hoặc chọn tệp .zip / .json",
    completeSavedBody:
      "Cơ sở dữ liệu nhập của bạn đã được lưu trong thư mục đã chọn. Mở Path trên iPhone và vào Cài đặt → Quản lý dữ liệu → Sao lưu & khôi phục → Nhập dữ liệu.",
    completeDownloadBody:
      "Cơ sở dữ liệu nhập của bạn đã được tải xuống tự động. Mở Path trên iPhone và vào Cài đặt → Quản lý dữ liệu → Sao lưu & khôi phục → Nhập dữ liệu.",
    handoffTitle: "Cách nhập vào Path trên iPhone",
    handoffStep1: "Chuyển tệp .db sang iPhone của bạn qua AirDrop hoặc iCloud Drive.",
    handoffStep2:
      "Mở Path trên iPhone của bạn, sau đó vào Cài đặt → Quản lý dữ liệu → Sao lưu & khôi phục → Nhập dữ liệu.",
    handoffStep3: "Chọn tệp cơ sở dữ liệu để bắt đầu nhập dữ liệu.",
    rangeReplaceNotice:
      "Việc nhập sẽ thay thế dòng thời gian mà Path đã ghi trên iPhone của bạn trong khoảng {range}. Nếu bạn đã dùng Path trong những ngày này, hãy xuất bản sao lưu trong Path trước.",
    privacyStatement:
      "Path Import được thiết kế để hoạt động ngoại tuyến: tất cả các tệp bạn chọn được đọc và chuyển đổi hoàn toàn cục bộ trên thiết bị này mà không tải lên bất kỳ dữ liệu nào. Sau khi trang tải xong, bạn có thể ngắt kết nối internet.",
  },
};

export function detectLocale(): LocaleCode {
  if (typeof window === "undefined") {
    return "en";
  }
  try {
    const saved = localStorage.getItem("path_import_locale") as LocaleCode | null;
    if (saved && allTranslations[saved]) {
      return saved;
    }
    const navLangs = navigator.languages || [navigator.language || "en"];
    for (const lang of navLangs) {
      const normalized = lang.toLowerCase();
      if (normalized.startsWith("zh-cn") || normalized.startsWith("zh-sg") || normalized === "zh-hans") {
        return "zh-Hans";
      }
      if (
        normalized.startsWith("zh-tw") ||
        normalized.startsWith("zh-hk") ||
        normalized.startsWith("zh-mo") ||
        normalized === "zh-hant"
      ) {
        return "zh-Hant";
      }
      for (const locale of SUPPORTED_LOCALES) {
        if (normalized === locale.code.toLowerCase() || normalized.startsWith(`${locale.code.toLowerCase()}-`)) {
          return locale.code;
        }
      }
    }
  } catch {
    // Ignore storage/navigator issues
  }
  return "en";
}

export function getTranslations(locale: LocaleCode): TranslationStrings {
  return allTranslations[locale] || enTranslations;
}
