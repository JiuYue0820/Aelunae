'use strict';
// Keep the launch screen independent of the full renderer catalogue.
((root, registry) => {
  const rows = [
    ['Aelunae 启动界面','Aelunae startup','Aelunae の起動画面','Aelunae-Startbildschirm','Экран запуска Aelunae','Écran de démarrage d’Aelunae','Pantalla de inicio de Aelunae','Schermata di avvio di Aelunae','Tela de inicialização do Aelunae','Aelunae 시작 화면'],
    ['最小化','Minimize','最小化','Minimieren','Свернуть','Réduire','Minimizar','Riduci a icona','Minimizar','최소화'],
    ['最大化或还原','Maximize or restore','最大化または元に戻す','Maximieren oder wiederherstellen','Развернуть или восстановить','Agrandir ou restaurer','Maximizar o restaurar','Ingrandisci o ripristina','Maximizar ou restaurar','최대화 또는 복원'],
    ['关闭','Close','閉じる','Schließen','Закрыть','Fermer','Cerrar','Chiudi','Fechar','닫기'],
    ['正在启动 Aelunae…','Starting Aelunae…','Aelunae を起動しています…','Aelunae wird gestartet…','Запуск Aelunae…','Démarrage d’Aelunae…','Iniciando Aelunae…','Avvio di Aelunae…','Iniciando o Aelunae…','Aelunae 시작 중…'],
    ['正在读取会话并准备界面…','Loading conversations and preparing the interface…','会話を読み込み、画面を準備しています…','Unterhaltungen werden geladen und die Oberfläche wird vorbereitet…','Загружаем беседы и готовим интерфейс…','Chargement des conversations et préparation de l’interface…','Cargando conversaciones y preparando la interfaz…','Caricamento delle conversazioni e preparazione dell’interfaccia…','Carregando conversas e preparando a interface…','대화를 불러오고 화면을 준비하는 중…'],
    ['正在恢复当前会话…','Restoring the current conversation…','現在の会話を復元しています…','Die aktuelle Unterhaltung wird wiederhergestellt…','Восстанавливаем текущую беседу…','Restauration de la conversation en cours…','Restaurando la conversación actual…','Ripristino della conversazione attuale…','Restaurando a conversa atual…','현재 대화 복원 중…'],
    ['Aelunae 启动失败','Aelunae could not start','Aelunae を起動できませんでした','Aelunae konnte nicht gestartet werden','Не удалось запустить Aelunae','Échec du démarrage d’Aelunae','Aelunae no pudo iniciarse','Impossibile avviare Aelunae','Não foi possível iniciar o Aelunae','Aelunae를 시작할 수 없습니다'],
    ['启动超时，请关闭 Aelunae 后重试。','Startup timed out. Close Aelunae and try again.','起動がタイムアウトしました。Aelunae を閉じてやり直してください。','Der Start dauerte zu lange. Aelunae schließen und erneut versuchen.','Время запуска истекло. Закройте Aelunae и повторите попытку.','Le démarrage a expiré. Fermez Aelunae et réessayez.','Se agotó el tiempo de inicio. Cierra Aelunae y vuelve a intentarlo.','Tempo di avvio scaduto. Chiudi Aelunae e riprova.','A inicialização demorou demais. Feche o Aelunae e tente novamente.','시작 시간이 초과되었습니다. Aelunae를 닫고 다시 시도하세요.'],
    ['请通过 Aelunae 桌面程序启动','Open the Aelunae desktop app to continue.','Aelunae デスクトップアプリを開いてください。','Zum Fortfahren die Aelunae-Desktop-App öffnen.','Откройте настольное приложение Aelunae.','Ouvrez l’application de bureau Aelunae pour continuer.','Abre la aplicación de escritorio de Aelunae.','Apri l’app desktop Aelunae per continuare.','Abra o aplicativo Aelunae para desktop.','계속하려면 Aelunae 데스크톱 앱을 여세요.'],
    ['无法加载 {0}','Could not load {0}','{0} を読み込めませんでした','{0} konnte nicht geladen werden','Не удалось загрузить {0}','Impossible de charger {0}','No se pudo cargar {0}','Impossibile caricare {0}','Não foi possível carregar {0}','{0}을(를) 불러올 수 없습니다'],
    ['会话文件无法读取，请保留原文件后再恢复','The conversation file could not be read. Keep a copy before restoring it.','会話ファイルを読み込めませんでした。復元前に元のファイルを保存してください。','Die Unterhaltungsdatei ist nicht lesbar. Vor der Wiederherstellung eine Kopie sichern.','Не удалось прочитать файл бесед. Сохраните копию перед восстановлением.','Impossible de lire le fichier de conversations. Conservez une copie avant de le restaurer.','No se pudo leer el archivo de conversaciones. Guarda una copia antes de restaurarlo.','Impossibile leggere il file delle conversazioni. Conservane una copia prima del ripristino.','Não foi possível ler o arquivo de conversas. Guarde uma cópia antes de restaurá-lo.','대화 파일을 읽을 수 없습니다. 복원하기 전에 원본을 보관하세요.'],
  ];
  const dictionary = new Map(rows.map(row => [row[0], row]));
  function translate(language, source, ...args) {
    const index = registry.languages.findIndex(locale => locale.id === language);
    const text = dictionary.get(source)?.[index] ?? source;
    return args.length ? text.replace(/\{(\d+)\}/g, (_, index) => String(args[index] ?? '')) : text;
  }
  if (typeof module === 'object' && module.exports) module.exports = { rows, translate };
  else root.aelunaeBootLocale = translate;
})(globalThis, typeof module === 'object' && module.exports ? require('./locales') : globalThis.aelunaeLocales);
