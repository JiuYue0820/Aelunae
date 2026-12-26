// Static interface catalogues. Original UI strings only; never user messages or model output.
const catalogue = {
  "rows": [
    ["有帮助","Helpful","役に立った","Hilfreich","Полезно","Utile","Útil","Utile","Útil","도움이 됨"],
    ["没帮助","Not helpful","役に立たなかった","Nicht hilfreich","Бесполезно","Inutile","No es útil","Non utile","Não foi útil","도움이 안 됨"],
    ["从此处创建分支","Branch from here","ここから分岐","Ab hier verzweigen","Создать ветку отсюда","Créer une branche ici","Crear rama desde aquí","Crea ramo da qui","Criar ramificação aqui","여기서 분기"],
    ["分支 · {0}","Branch · {0}","分岐 · {0}","Zweig · {0}","Ветка · {0}","Branche · {0}","Rama · {0}","Ramo · {0}","Ramo · {0}","분기 · {0}"],
    ["返回原会话","Back to original chat","元の会話に戻る","Zum ursprünglichen Chat","К исходному чату","Revenir à la conversation initiale","Volver al chat original","Torna alla chat originale","Voltar à conversa original","원래 대화로 돌아가기"],
    ["{0} 个操作","{0} actions","{0} 件の操作","{0} Aktionen","Действий: {0}","{0} actions","{0} acciones","{0} azioni","{0} ações","작업 {0}개"],
    ["{0} 条命令","{0} commands","{0} 件のコマンド","{0} Befehle","Команд: {0}","{0} commandes","{0} comandos","{0} comandi","{0} comandos","명령 {0}개"],
    ["{0} 条失败","{0} failed","{0} 件失敗","{0} fehlgeschlagen","Ошибок: {0}","{0} échecs","Fallos: {0}","Errori: {0}","Falhas: {0}","실패 {0}개"],
    ["正在纠正工具参数","Correcting tool arguments","ツールの引数を修正中","Werkzeugargumente werden korrigiert","Исправление аргументов инструмента","Correction des arguments de l’outil","Corrigiendo los argumentos de la herramienta","Correzione degli argomenti dello strumento","Corrigindo os argumentos da ferramenta","도구 인수 수정 중"],
    ["整项任务时限（毫秒）。0 表示无限制。","Task deadline in milliseconds. 0 means unlimited.","タスク全体の制限時間（ミリ秒）。0 は無制限です。","Gesamtzeitlimit der Aufgabe in Millisekunden. 0 bedeutet unbegrenzt.","Общий лимит задачи в миллисекундах. 0 означает без ограничений.","Délai global de la tâche en millisecondes. 0 signifie illimité.","Límite total de la tarea en milisegundos. 0 significa sin límite.","Limite totale dell'attività in millisecondi. 0 significa illimitato.","Limite total da tarefa em milissegundos. 0 significa ilimitado.","전체 작업 제한 시간(밀리초)입니다. 0은 제한 없음을 뜻합니다."],
    ["来源会话：{0}","Source conversation: {0}","元の会話：{0}","Quellunterhaltung: {0}","Исходная беседа: {0}","Conversation source : {0}","Conversación de origen: {0}","Conversazione di origine: {0}","Conversa de origem: {0}","출처 대화: {0}"],
    ["启动与界面","Startup and interface","起動と画面","Start und Oberfläche","Запуск и интерфейс","Démarrage et interface","Inicio e interfaz","Avvio e interfaccia","Inicialização e interface","시작 및 인터페이스"],
    ["选择登录系统后是否自动打开 Aelunae，或最小化到任务栏。","Choose whether Aelunae opens or starts minimized after you sign in.","ログイン時に Aelunae を開くか、最小化して起動するかを選びます。","Wähle, ob Aelunae nach der Anmeldung geöffnet oder minimiert gestartet wird.","Выберите, открывать или сворачивать Aelunae при входе в систему.","Choisissez d’ouvrir Aelunae ou de le réduire à la connexion.","Elige si Aelunae se abre o se minimiza al iniciar sesión.","Scegli se aprire o ridurre a icona Aelunae all’accesso.","Escolha se o Aelunae abre ou inicia minimizado ao entrar no sistema.","로그인할 때 Aelunae를 열거나 최소화하여 시작할지 선택합니다."],
    ["隐藏到后台时，进行中的任务可以继续运行；直接关闭进程会退出应用。","Active tasks can continue in the background. Closing the process exits the app.","バックグラウンドでも実行中のタスクは続行できます。プロセスを終了するとアプリが閉じます。","Laufende Aufgaben können im Hintergrund weiterlaufen. Das Beenden des Prozesses schließt die App.","Активные задачи могут продолжаться в фоне. Завершение процесса закрывает приложение.","Les tâches actives peuvent continuer en arrière-plan. Arrêter le processus ferme l’application.","Las tareas activas pueden continuar en segundo plano. Cerrar el proceso sale de la aplicación.","Le attività in corso possono proseguire in background. Chiudere il processo termina l’app.","Tarefas em andamento podem continuar em segundo plano. Encerrar o processo fecha o aplicativo.","백그라운드에서도 실행 중인 작업이 계속됩니다. 프로세스를 종료하면 앱이 닫힙니다."],
    ["切换后立即更新应用界面，不影响会话内容或模型回答使用的语言。","The interface updates immediately. Conversations and the model’s reply language stay the same.","画面はすぐに切り替わります。会話の内容やモデルの回答言語は変わりません。","Die Oberfläche wird sofort umgestellt. Unterhaltungen und die Antwortsprache bleiben unverändert.","Интерфейс меняется сразу. Содержание бесед и язык ответов сохраняются.","L’interface se met à jour immédiatement. Les conversations et la langue des réponses restent inchangées.","La interfaz cambia de inmediato. El contenido y el idioma de las respuestas se mantienen.","L’interfaccia si aggiorna subito. Le conversazioni e la lingua delle risposte restano invariate.","A interface muda imediatamente. As conversas e o idioma das respostas permanecem os mesmos.","인터페이스가 즉시 바뀝니다. 대화 내용과 모델의 답변 언어는 그대로 유지됩니다."],
    ["在主页底部显示消息输入区。隐藏后仍可以浏览已有会话。","Show the message composer at the bottom of the home screen. You can still browse conversations when it is hidden.","ホーム画面の下部にメッセージ入力欄を表示します。非表示でも会話は閲覧できます。","Zeigt das Eingabefeld unten auf der Startseite. Unterhaltungen bleiben auch ohne das Feld zugänglich.","Показывает поле ввода внизу главной страницы. Беседы доступны и со скрытым полем.","Affiche la zone de saisie en bas de l’accueil. Les conversations restent accessibles lorsqu’elle est masquée.","Muestra el cuadro de mensajes en la parte inferior. Puedes consultar las conversaciones aunque esté oculto.","Mostra il campo dei messaggi in fondo alla pagina iniziale. Puoi consultare le conversazioni anche se è nascosto.","Mostra a caixa de mensagem no rodapé da tela inicial. As conversas permanecem acessíveis com a caixa oculta.","홈 화면 하단에 메시지 입력창을 표시합니다. 숨겨도 기존 대화를 볼 수 있습니다."],
    ["请求暂时失败时的重试次数。设为 0 时，失败后立即停止，不再自动重试。","Number of retries after a temporary failure. Set to 0 to stop as soon as a request fails.","一時的な失敗の後に再試行する回数です。0 にすると失敗時にすぐ停止します。","Anzahl der Versuche nach einem vorübergehenden Fehler. Bei 0 endet die Anfrage nach dem ersten Fehler.","Число повторов при временном сбое. Значение 0 останавливает запрос при первом сбое.","Nombre de tentatives après un échec temporaire. Avec 0, la requête s’arrête au premier échec.","Número de reintentos tras un fallo temporal. Usa 0 para detenerte tras el primer fallo.","Numero di tentativi dopo un errore temporaneo. Con 0 la richiesta si ferma al primo errore.","Número de novas tentativas após falha temporária. Use 0 para parar na primeira falha.","일시적 실패 후 재시도 횟수입니다. 0으로 설정하면 첫 실패에서 중지합니다."],
    ["第一次重试前等待的时间（毫秒）。","Delay before the first retry, in milliseconds.","最初の再試行までの待ち時間（ミリ秒）。","Wartezeit bis zum ersten erneuten Versuch in Millisekunden.","Ожидание перед первым повтором в миллисекундах.","Délai avant la première nouvelle tentative, en millisecondes.","Espera antes del primer reintento, en milisegundos.","Attesa prima del primo nuovo tentativo, in millisecondi.","Espera antes da primeira nova tentativa, em milissegundos.","첫 재시도까지 대기하는 시간(밀리초)입니다."],
    ["连续失败时，单次重试最多等待多久（毫秒）。","Maximum delay between consecutive retries, in milliseconds.","連続して失敗した場合の再試行間隔の上限（ミリ秒）。","Maximale Wartezeit zwischen erneuten Versuchen in Millisekunden.","Максимальная пауза между повторами в миллисекундах.","Délai maximal entre deux tentatives, en millisecondes.","Espera máxima entre reintentos consecutivos, en milisegundos.","Attesa massima tra tentativi consecutivi, in millisecondi.","Espera máxima entre tentativas consecutivas, em milissegundos.","연속 실패 시 재시도 사이의 최대 대기 시간(밀리초)입니다."],
    ["等待一次模型请求的最长时间（毫秒）。","Maximum wait for a single model request, in milliseconds.","モデルへの 1 回のリクエストを待つ上限（ミリ秒）。","Maximale Wartezeit pro Modellanfrage in Millisekunden.","Максимальное ожидание одного запроса к модели в миллисекундах.","Délai maximal pour une requête au modèle, en millisecondes.","Tiempo máximo para una petición al modelo, en milisegundos.","Attesa massima per una richiesta al modello, in millisecondi.","Espera máxima por uma solicitação ao modelo, em milissegundos.","모델 요청 1회의 최대 대기 시간(밀리초)입니다."],
    ["默认允许单条终端命令运行的最长时间（毫秒）。","Default time limit for one terminal command, in milliseconds.","ターミナルコマンド 1 件の既定の実行時間上限（ミリ秒）。","Standardzeitlimit für einen Terminalbefehl in Millisekunden.","Стандартный лимит одной команды терминала в миллисекундах.","Durée limite par défaut d’une commande de terminal, en millisecondes.","Límite predeterminado por comando de terminal, en milisegundos.","Tempo limite predefinito per un comando del terminale, in millisecondi.","Limite padrão de um comando de terminal, em milissegundos.","터미널 명령 1회의 기본 실행 제한 시간(밀리초)입니다."],
    ["从开始执行到返回结果，整项任务最多可运行多久（毫秒）。","Maximum task duration from start to result, in milliseconds.","開始から結果までタスク全体に使える時間の上限（ミリ秒）。","Maximale Aufgabendauer vom Start bis zum Ergebnis in Millisekunden.","Максимальная длительность задачи от запуска до результата в миллисекундах.","Durée maximale de la tâche, du démarrage au résultat, en millisecondes.","Duración máxima de la tarea, desde el inicio hasta el resultado, en milisegundos.","Durata massima dell’attività dall’avvio al risultato, in millisecondi.","Duração máxima da tarefa, do início ao resultado, em milissegundos.","시작부터 결과 반환까지 작업 전체의 최대 실행 시간(밀리초)입니다."],
    ["编辑支持的文件后自动检查常见错误，并将诊断结果反馈给助手。","Check supported files for common errors after edits and send diagnostics to the assistant.","対応ファイルの編集後に一般的なエラーを調べ、診断結果をアシスタントに返します。","Prüft unterstützte Dateien nach Änderungen und meldet häufige Fehler an den Assistenten.","Проверяет изменённые поддерживаемые файлы и передаёт диагностику помощнику.","Vérifie les fichiers pris en charge après modification et transmet le diagnostic à l’assistant.","Revisa los archivos compatibles tras editar y envía el diagnóstico al asistente.","Controlla i file supportati dopo le modifiche e invia la diagnostica all’assistente.","Verifica os arquivos compatíveis após edições e envia o diagnóstico ao assistente.","지원되는 파일을 편집한 뒤 일반적인 오류를 확인해 어시스턴트에 진단 결과를 보냅니다."],
    ["重复读取未修改的文件时复用结果，以减少磁盘访问。","Reuse results when rereading unchanged files to reduce disk access.","未変更のファイルを再度読むときに結果を再利用し、ディスクアクセスを減らします。","Verwendet gelesene Ergebnisse für unveränderte Dateien erneut und spart Datenträgerzugriffe.","Повторно использует результаты чтения неизменённых файлов для сокращения обращений к диску.","Réutilise les résultats de lecture des fichiers inchangés pour limiter les accès au disque.","Reutiliza lecturas de archivos sin cambios para reducir el acceso al disco.","Riutilizza le letture dei file invariati per ridurre l’accesso al disco.","Reutiliza resultados de arquivos inalterados para reduzir o acesso ao disco.","변경되지 않은 파일을 다시 읽을 때 결과를 재사용해 디스크 접근을 줄입니다."],
    ["默认模型","Default model","既定のモデル","Standardmodell","Модель по умолчанию","Modèle par défaut","Modelo predeterminado","Modello predefinito","Modelo padrão","기본 모델 설정"],
    ["新会话默认使用这个模型。也可以在某个会话中单独选择其他模型，不影响这里的默认值。","New conversations use this model. You can choose a different model in any conversation without changing the default.","新しい会話でこのモデルを使います。会話内で別のモデルを選んでも既定値は変わりません。","Neue Unterhaltungen verwenden dieses Modell. Eine abweichende Wahl in einer Unterhaltung ändert den Standard nicht.","Новые беседы используют эту модель. Выбор другой модели в отдельной беседе не изменяет настройку.","Les nouvelles conversations utilisent ce modèle. Un autre choix dans une conversation ne change pas la valeur par défaut.","Las conversaciones nuevas usan este modelo. Puedes elegir otro en una conversación sin cambiar el valor predeterminado.","Le nuove conversazioni usano questo modello. Una scelta diversa in una conversazione non cambia il valore predefinito.","Novas conversas usam este modelo. Você pode escolher outro em uma conversa sem mudar o padrão.","새 대화에는 이 모델을 사용합니다. 대화에서 다른 모델을 골라도 기본값은 유지됩니다."],
    ["用于生成会话标题等轻量任务。可留空；没有单独指定时，相关任务会使用主模型。","Used for lightweight tasks such as naming conversations. Leave blank to use the main model.","会話タイトルの生成などに使います。空欄の場合はメインモデルを使います。","Für einfache Aufgaben wie Unterhaltungstitel. Leer lassen, um das Hauptmodell zu verwenden.","Для простых задач, например создания заголовков бесед. Если поле пустое, используется основная модель.","Pour les tâches légères comme les titres de conversation. Laissez vide pour utiliser le modèle principal.","Para tareas sencillas como titular conversaciones. Vacío usa el modelo principal.","Per compiti semplici come i titoli delle conversazioni. Lascia vuoto per usare il modello principale.","Para tarefas leves, como títulos de conversas. Deixe em branco para usar o modelo principal.","대화 제목 생성 같은 간단한 작업에 사용합니다. 비우면 기본 모델을 사용합니다."],
    ["{0}：{1}","{0}: {1}","{0}：{1}","{0}: {1}","{0}: {1}","{0} : {1}","{0}: {1}","{0}: {1}","{0}: {1}","{0}: {1}"],
    ["搜索 {0}","Search {0}","{0}を検索","{0} durchsuchen","Поиск: {0}","Rechercher dans {0}","Buscar en {0}","Cerca in {0}","Pesquisar em {0}","{0} 검색"],
    ["永久记忆 · 重要用户事实","Permanent memory · Key facts about the user","永続記憶 · ユーザーの重要な情報","Dauerhaftes Gedächtnis · Wichtige Nutzerangaben","Постоянная память · Важные данные о пользователе","Mémoire permanente · Informations clés sur l’utilisateur","Memoria permanente · Datos clave del usuario","Memoria permanente · Informazioni importanti sull’utente","Memória permanente · Informações importantes sobre o usuário","영구 기억 · 중요한 사용자 정보"],
    ["角色设定 · 提示词","Character settings · Prompt","キャラクター設定 · プロンプト","Charaktereinstellungen · Prompt","Настройки персонажа · Промпт","Paramètres du personnage · Prompt","Ajustes del personaje · Prompt","Impostazioni del personaggio · Prompt","Configuração do personagem · Prompt","캐릭터 설정 · 프롬프트"],
    ["壁纸与背景","Wallpaper and background","壁紙と背景","Hintergrundbilder und Farben","Обои и фон","Fond d’écran et arrière-plan","Fondo de pantalla y fondo","Sfondo e colori","Papel de parede e plano de fundo","배경 화면 및 배경색"],
    ["选择图片、视频或网页。没有合适的壁纸时，可以保留纯色背景。","Choose an image, video, or web page. You can also keep a solid background.","画像、動画、またはウェブページを選びます。単色の背景も使えます。","Bild, Video oder Webseite auswählen. Ein einfarbiger Hintergrund ist ebenfalls möglich.","Выберите изображение, видео или веб-страницу. Можно оставить однотонный фон.","Choisissez une image, une vidéo ou une page web. Vous pouvez aussi conserver un fond uni.","Elige una imagen, un vídeo o una página web. También puedes dejar un fondo liso.","Scegli un’immagine, un video o una pagina web. Puoi anche mantenere uno sfondo uniforme.","Escolha uma imagem, um vídeo ou uma página web. Você também pode manter uma cor sólida.","이미지, 동영상 또는 웹페이지를 고르세요. 단색 배경을 그대로 사용할 수도 있습니다."],
    ["0% 为完全不透明；调高后可透过主页侧边栏看到后方的壁纸。","At 0% the sidebar is opaque. Increase the value to reveal the wallpaper behind it.","0% ではサイドバーは不透明です。値を上げると壁紙が透けて見えます。","Bei 0 % ist die Seitenleiste undurchsichtig. Höhere Werte lassen das Hintergrundbild durchscheinen.","При 0% панель непрозрачна. Увеличьте значение, чтобы проступили обои.","À 0 %, la barre latérale est opaque. Augmentez la valeur pour laisser apparaître le fond.","Con 0 % la barra lateral es opaca. Aumenta el valor para ver el fondo a través de ella.","A 0% la barra laterale è opaca. Aumenta il valore per mostrare lo sfondo sottostante.","Com 0%, a barra lateral é opaca. Aumente o valor para ver o papel de parede por trás.","0%에서는 사이드바가 불투명합니다. 값을 높이면 뒤의 배경 화면이 보입니다."],
    ["角色显示在输入框上沿。","Show the character along the top of the composer.","入力欄の上端にキャラクターを表示します。","Zeigt die Figur am oberen Rand des Eingabefelds.","Показывает персонажа у верхнего края поля ввода.","Affiche le personnage en haut de la zone de saisie.","Muestra al personaje encima del cuadro de mensajes.","Mostra il personaggio sopra il campo dei messaggi.","Mostra o personagem no topo da caixa de mensagem.","입력창 위쪽에 캐릭터를 표시합니다."],
    ["双姿态原画","Original artwork in two poses","2 種類のポーズの原画","Originalzeichnung mit zwei Posen","Оригинальные иллюстрации в двух позах","Illustrations originales en deux poses","Ilustraciones originales en dos poses","Illustrazioni originali in due pose","Ilustrações originais em duas poses","두 자세의 원화"],
    ["Lunessa · 点击打招呼","Lunessa · Click to say hello","Lunessa · クリックして挨拶","Lunessa · Zum Begrüßen klicken","Lunessa · Нажмите, чтобы поздороваться","Lunessa · Cliquez pour dire bonjour","Lunessa · Haz clic para saludar","Lunessa · Fai clic per salutare","Lunessa · Clique para cumprimentar","Lunessa · 클릭하여 인사하기"],
    ["Lunessa，点击打招呼","Lunessa, click to say hello","Lunessa にクリックで挨拶","Lunessa, zum Begrüßen klicken","Lunessa, нажмите, чтобы поздороваться","Lunessa, cliquez pour dire bonjour","Lunessa, haz clic para saludar","Lunessa, fai clic per salutare","Lunessa, clique para cumprimentar","Lunessa, 클릭하여 인사하기"],
    ["显示在壁纸库中的名称。","Name shown in the wallpaper library.","壁紙ライブラリに表示する名前。","Name in der Hintergrundbildsammlung.","Имя для библиотеки обоев.","Nom affiché dans la bibliothèque de fonds d’écran.","Nombre de la biblioteca de fondos de pantalla.","Nome mostrato nella libreria degli sfondi.","Nome exibido na biblioteca de papéis de parede.","배경 화면 보관함에 표시되는 이름입니다."],
    ["可选，记录壁纸的内容或用途。","Optional. Describe the wallpaper or its purpose.","任意。壁紙の内容や用途を記録します。","Optional. Inhalt oder Zweck des Hintergrundbilds festhalten.","Необязательно. Опишите обои или их назначение.","Facultatif. Décrivez le fond d’écran ou son usage.","Opcional. Describe el fondo de pantalla o su uso.","Facoltativo. Descrivi lo sfondo o il suo scopo.","Opcional. Descreva o papel de parede ou sua finalidade.","선택 사항입니다. 배경 화면의 내용이나 용도를 적으세요."],
    ["可选，记录文件出处或作者。","Optional. Record the source or author.","任意。ファイルの出典や作者を記録します。","Optional. Quelle oder Urheber angeben.","Необязательно. Укажите источник или автора файла.","Facultatif. Indiquez la source ou l’auteur du fichier.","Opcional. Indica la fuente o la autoría del archivo.","Facoltativo. Annota la fonte o l’autore del file.","Opcional. Registre a origem ou autoria do arquivo.","선택 사항입니다. 파일의 출처나 작성자를 적으세요."],
    ["选择填满窗口、保留完整画面，或拉伸以匹配窗口尺寸。","Fill the window, fit the whole image, or stretch to match the window size.","ウィンドウを埋めるか、全体を表示するか、サイズに合わせて引き伸ばすかを選びます。","Fenster füllen, das ganze Bild einpassen oder auf die Fenstergröße strecken.","Заполните окно, впишите изображение целиком или растяните его по размеру окна.","Remplissez la fenêtre, affichez l’image entière ou étirez-la aux dimensions de la fenêtre.","Llena la ventana, encaja toda la imagen o estírala para ajustarla a la ventana.","Riempi la finestra, adatta tutta l’immagine o allungala alle dimensioni della finestra.","Preencha a janela, encaixe toda a imagem ou estique até o tamanho da janela.","창을 채우거나, 전체 이미지를 맞추거나, 창 크기에 맞게 늘립니다."],
    ["稳定定位方式和多次成功启动的图标会自动记住；图标坐标只作提示，使用前会重新读取。","Reliable ways to find apps and icons that repeatedly launch successfully are saved. Icon positions are checked again before use.","信頼できる検索方法と繰り返し起動できたアイコンを保存します。アイコンの位置は使用前に再確認します。","Zuverlässige Suchmethoden und wiederholt erfolgreich gestartete Symbole werden gespeichert. Symbolpositionen werden vor Gebrauch erneut geprüft.","Надёжные способы поиска и значки с повторными успешными запусками сохраняются. Позиции значков уточняются перед использованием.","Les méthodes de recherche fiables et les icônes lancées avec succès plusieurs fois sont mémorisées. Les positions sont vérifiées avant usage.","Se guardan los métodos fiables y los iconos que se iniciaron bien varias veces. La posición de cada icono se comprueba antes de usarlo.","I metodi di ricerca affidabili e le icone avviate più volte vengono memorizzati. Le posizioni vengono ricontrollate prima dell’uso.","Métodos confiáveis de busca e ícones abertos com sucesso várias vezes são salvos. As posições são conferidas antes do uso.","안정적인 찾기 방식과 여러 번 실행된 아이콘을 기억합니다. 사용 전에 아이콘 위치를 다시 확인합니다."],
    ["全屏分析","Screen analysis","画面全体の分析","Bildschirmanalyse","Анализ экрана","Analyse de l’écran","Análisis de pantalla","Analisi dello schermo","Análise da tela","전체 화면 분석"],
    ["分析截图","Analyze screenshot","スクリーンショットを分析","Screenshot analysieren","Анализировать снимок","Analyser la capture","Analizar captura","Analizza lo screenshot","Analisar captura","스크린샷 분석"],
    ["移除引用","Remove reference","参照を削除","Referenz entfernen","Удалить ссылку","Retirer la référence","Quitar referencia","Rimuovi riferimento","Remover referência","참조 제거"],
    ["AI 回复","AI reply","AI の回答","KI-Antwort","Ответ ИИ","Réponse de l’IA","Respuesta de la IA","Risposta dell’IA","Resposta da IA","AI 답변"],
    ["已复制。","Copied.","コピーしました。","Kopiert.","Скопировано.","Copié.","Copiado.","Copiato.","Copiado.","복사했습니다."],
    ["无法复制，可手动选中回复。","Could not copy. You can select the reply instead.","コピーできませんでした。回答は手動で選択できます。","Kopieren fehlgeschlagen. Die Antwort kann markiert werden.","Не удалось скопировать. Ответ можно выделить вручную.","Impossible de copier. Vous pouvez sélectionner la réponse.","No se pudo copiar. Puedes seleccionar la respuesta manualmente.","Copia non riuscita. Puoi selezionare la risposta manualmente.","Não foi possível copiar. Você pode selecionar a resposta manualmente.","복사할 수 없습니다. 답변을 직접 선택할 수 있습니다."],
    ["截图预览","Screenshot preview","スクリーンショットのプレビュー","Screenshot-Vorschau","Предпросмотр снимка","Aperçu de la capture","Vista previa de la captura","Anteprima dello screenshot","Prévia da captura","스크린샷 미리보기"],
    ["发送后才会将这张截图传给主模型。","This screenshot is sent to the main model only when you submit.","スクリーンショットは送信時にだけメインモデルに渡されます。","Der Screenshot wird erst beim Senden an das Hauptmodell übermittelt.","Снимок будет отправлен основной модели только после подтверждения.","La capture est transmise au modèle principal uniquement à l’envoi.","La captura solo se envía al modelo principal al pulsar Enviar.","Lo screenshot viene inviato al modello principale solo al momento dell’invio.","A captura só é enviada ao modelo principal quando você confirma o envio.","전송을 눌러야 스크린샷이 기본 모델로 전달됩니다."],
    ["想分析什么？留空则概览屏幕。","What should I look at? Leave blank for an overview.","何を分析しますか？空欄なら画面全体を要約します。","Was soll analysiert werden? Leer lassen für eine Übersicht.","Что проанализировать? Оставьте поле пустым для обзора экрана.","Que faut-il analyser ? Laissez le champ vide pour un aperçu.","¿Qué quieres analizar? Déjalo en blanco para un resumen.","Che cosa vuoi analizzare? Lascia vuoto per una panoramica.","O que você quer analisar? Deixe em branco para ver um resumo.","무엇을 분석할까요? 비워 두면 화면 전체를 요약합니다."],
    ["不保存会话","No conversation history","会話を保存しない","Kein Gesprächsverlauf","Без сохранения беседы","Conversation non enregistrée","Sin historial de conversación","Conversazione non salvata","Conversa não salva","대화 기록을 저장하지 않음"],
    ["主模型","Main model","メインモデル","Hauptmodell","Основная модель","Modèle principal","Modelo principal","Modello principale","Modelo principal","기본 모델"],
    ["主模型：{0}","Main model: {0}","メインモデル：{0}","Hauptmodell: {0}","Основная модель: {0}","Modèle principal : {0}","Modelo principal: {0}","Modello principale: {0}","Modelo principal: {0}","기본 모델: {0}"],
    ["所选文字","Selected text","選択したテキスト","Ausgewählter Text","Выделенный текст","Texte sélectionné","Texto seleccionado","Testo selezionato","Texto selecionado","선택한 텍스트"],
    ["文件名","File name","ファイル名","Dateiname","Имя файла","Nom du fichier","Nombre del archivo","Nome del file","Nome do arquivo","파일 이름"],
    ["文件夹名","Folder name","フォルダー名","Ordnername","Имя папки","Nom du dossier","Nombre de la carpeta","Nome della cartella","Nome da pasta","폴더 이름"],
    ["（仅引用开头部分）","(only the beginning is included)","（冒頭のみを参照）","(nur der Anfang wird übernommen)","(цитируется только начало)","(seul le début est inclus)","(solo se incluye el principio)","(è incluso solo l’inizio)","(somente o início foi incluído)","(앞부분만 참조함)"],
    ["正在请求主模型…","Waiting for the main model…","メインモデルに問い合わせています…","Warte auf das Hauptmodell…","Ожидание основной модели…","En attente du modèle principal…","Esperando al modelo principal…","In attesa del modello principale…","Aguardando o modelo principal…","기본 모델 응답을 기다리는 중…"],
    ["正在生成…","Generating…","生成しています…","Wird generiert…","Генерация…","Génération en cours…","Generando…","Generazione in corso…","Gerando…","생성 중…"],
    ["回复完成。","Reply complete.","回答が完了しました。","Antwort fertig.","Ответ готов.","Réponse terminée.","Respuesta completada.","Risposta completata.","Resposta concluída.","답변을 완료했습니다."],
    ["已停止。","Stopped.","停止しました。","Gestoppt.","Остановлено.","Arrêté.","Detenido.","Interrotto.","Interrompido.","중지했습니다."],
    ["已达到本次回复长度上限。","This reply reached its length limit.","回答の長さが上限に達しました。","Die Antwort hat die Längenbegrenzung erreicht.","Достигнут предел длины ответа.","La réponse a atteint sa longueur maximale.","La respuesta alcanzó su longitud máxima.","La risposta ha raggiunto la lunghezza massima.","A resposta atingiu o comprimento máximo.","답변 길이 제한에 도달했습니다."],
    ["请先在模型设置中配置并启用主模型。","Configure and enable a main model in Model settings first.","モデル設定でメインモデルを設定して有効にしてください。","Zuerst in den Modelleinstellungen ein Hauptmodell einrichten und aktivieren.","Сначала настройте и включите основную модель в настройках моделей.","Configurez et activez d’abord un modèle principal dans les réglages des modèles.","Configura y activa primero un modelo principal en los ajustes de modelos.","Configura e attiva prima un modello principale nelle impostazioni dei modelli.","Configure e ative primeiro um modelo principal nas configurações de modelos.","모델 설정에서 기본 모델을 구성하고 활성화하세요."],
    ["当前主模型未启用图片输入。请在模型设置中选择支持图片的主模型。","Image input is not enabled on your main model. Choose an image-capable main model in Model settings.","メインモデルで画像入力が無効です。モデル設定で画像対応のモデルを選んでください。","Bildeingabe ist für das Hauptmodell nicht aktiviert. Ein Modell mit Bildunterstützung auswählen.","Ввод изображений отключён. Выберите основную модель с поддержкой изображений.","L’entrée d’images est désactivée. Choisissez un modèle principal compatible dans les réglages.","La entrada de imágenes está desactivada. Elige un modelo principal compatible en los ajustes.","L’input di immagini è disattivato. Seleziona un modello principale compatibile nelle impostazioni.","A entrada de imagens está desativada. Selecione um modelo principal compatível nas configurações.","기본 모델에 이미지 입력이 꺼져 있습니다. 모델 설정에서 이미지를 지원하는 기본 모델을 고르세요."],
    ["主模型已变更，请关闭后重新打开此窗口。","The main model has changed. Close and reopen this window.","メインモデルが変わりました。このウィンドウを開き直してください。","Das Hauptmodell wurde gewechselt. Dieses Fenster erneut öffnen.","Основная модель изменилась. Закройте и откройте окно заново.","Le modèle principal a changé. Fermez puis rouvrez cette fenêtre.","El modelo principal ha cambiado. Cierra y vuelve a abrir esta ventana.","Il modello principale è cambiato. Chiudi e riapri questa finestra.","O modelo principal mudou. Feche e reabra esta janela.","기본 모델이 변경되었습니다. 창을 닫고 다시 여세요."],
    ["无法获取当前显示器的截图。请检查系统截屏权限后重试。","Could not capture the current display. Check system screen-capture permissions and try again.","現在の画面をキャプチャできません。システムの画面収録権限を確認してください。","Der Bildschirm konnte nicht aufgenommen werden. Systemberechtigungen prüfen und erneut versuchen.","Не удалось снять экран. Проверьте системные разрешения на захват экрана и повторите попытку.","Impossible de capturer l’écran. Vérifiez les autorisations de capture et réessayez.","No se pudo capturar la pantalla. Revisa los permisos del sistema y vuelve a intentarlo.","Impossibile acquisire lo schermo. Verifica le autorizzazioni di sistema e riprova.","Não foi possível capturar a tela. Verifique as permissões do sistema e tente novamente.","현재 화면을 캡처할 수 없습니다. 시스템의 화면 캡처 권한을 확인하고 다시 시도하세요."],
    ["请输入有效的问题（最多 4000 字符）。","Enter a valid question (up to 4,000 characters).","有効な質問を入力してください（4,000 文字まで）。","Eine gültige Frage eingeben (maximal 4.000 Zeichen).","Введите вопрос длиной до 4 000 символов.","Saisissez une question valide (4 000 caractères maximum).","Introduce una pregunta válida (hasta 4000 caracteres).","Inserisci una domanda valida (massimo 4.000 caratteri).","Digite uma pergunta válida (até 4.000 caracteres).","올바른 질문을 입력하세요(최대 4,000자)."],
    ["请求超时，请重试。","The request timed out. Try again.","リクエストがタイムアウトしました。やり直してください。","Zeitlimit der Anfrage erreicht. Erneut versuchen.","Время запроса истекло. Повторите попытку.","La requête a expiré. Réessayez.","Se agotó el tiempo de la solicitud. Vuelve a intentarlo.","Tempo della richiesta scaduto. Riprova.","A solicitação expirou. Tente novamente.","요청 시간이 초과되었습니다. 다시 시도하세요."],
    ["主模型拒绝了请求，请检查 API Key 和模型权限。","The main model rejected the request. Check its API key and permissions.","メインモデルが要求を拒否しました。API キーと権限を確認してください。","Das Hauptmodell hat die Anfrage abgelehnt. API-Schlüssel und Rechte prüfen.","Основная модель отклонила запрос. Проверьте ключ API и права доступа.","Le modèle principal a refusé la requête. Vérifiez sa clé API et ses autorisations.","El modelo principal rechazó la solicitud. Comprueba la clave API y los permisos.","Il modello principale ha rifiutato la richiesta. Verifica la chiave API e i permessi.","O modelo principal rejeitou a solicitação. Verifique a chave de API e as permissões.","기본 모델이 요청을 거부했습니다. API 키와 모델 권한을 확인하세요."],
    ["已有一个请求在执行。","A request is already running.","すでにリクエストを実行しています。","Eine Anfrage läuft bereits.","Запрос уже выполняется.","Une requête est déjà en cours.","Ya hay una solicitud en curso.","C’è già una richiesta in corso.","Já existe uma solicitação em andamento.","이미 요청을 처리하고 있습니다."],
    ["主模型没有返回可显示的回复。","The main model returned no text to display.","メインモデルは表示できる回答を返しませんでした。","Das Hauptmodell hat keinen anzeigbaren Text zurückgegeben.","Основная модель не вернула текст для отображения.","Le modèle principal n’a renvoyé aucun texte à afficher.","El modelo principal no devolvió texto que se pueda mostrar.","Il modello principale non ha restituito testo da mostrare.","O modelo principal não retornou texto para exibir.","기본 모델이 표시할 수 있는 텍스트를 반환하지 않았습니다."],
    ["无法获取回复，请检查主模型配置或网络后重试。","Could not get a reply. Check the main model and your connection, then try again.","回答を取得できません。メインモデルの設定と接続を確認してください。","Keine Antwort erhalten. Modelleinstellungen und Verbindung prüfen und erneut versuchen.","Не удалось получить ответ. Проверьте настройки модели и сеть, затем повторите попытку.","Impossible d’obtenir une réponse. Vérifiez le modèle et la connexion, puis réessayez.","No se pudo obtener una respuesta. Comprueba el modelo y la conexión y vuelve a intentarlo.","Impossibile ottenere una risposta. Verifica il modello e la connessione e riprova.","Não foi possível obter uma resposta. Verifique o modelo e a conexão e tente novamente.","답변을 받을 수 없습니다. 기본 모델 설정과 네트워크를 확인한 뒤 다시 시도하세요."],
    ["快问窗口加载失败，请关闭后重试。","Quick Ask could not open. Close the window and try again.","クイック質問を開けません。ウィンドウを閉じてやり直してください。","Quick Ask konnte nicht geöffnet werden. Fenster schließen und erneut versuchen.","Не удалось открыть быстрый вопрос. Закройте окно и повторите попытку.","Impossible d’ouvrir la fenêtre de question rapide. Fermez-la et réessayez.","No se pudo abrir la consulta rápida. Cierra la ventana y vuelve a intentarlo.","Impossibile aprire la domanda rapida. Chiudi la finestra e riprova.","Não foi possível abrir a pergunta rápida. Feche a janela e tente novamente.","빠른 질문을 열 수 없습니다. 창을 닫고 다시 시도하세요."],
    ["请概括当前屏幕的主要内容，并说明你能从画面中看出什么。看不清的部分请标明。","Summarize what is visible on this screen. Point out any details you cannot read confidently.","現在の画面の主な内容を要約してください。判読できない部分は明記してください。","Fasse den Inhalt des Bildschirms zusammen und weise auf unleserliche Details hin.","Кратко опиши содержимое экрана и отметь, что не удалось уверенно прочитать.","Résume ce qui est visible à l’écran et signale les détails difficiles à lire.","Resume lo visible en pantalla e indica los detalles que no puedas leer con claridad.","Riassumi cosa si vede sullo schermo e indica i dettagli che non riesci a leggere con certezza.","Resuma o que aparece na tela e indique os detalhes que você não consegue ler com segurança.","화면에 보이는 주요 내용을 요약하고, 확실히 읽기 어려운 부분을 표시해 주세요."],
    ["待发任务（{0}）","Queued tasks ({0})","待機タスク（{0}）","Wartende Aufgaben ({0})","Задачи в очереди ({0})","Tâches en attente ({0})","Tareas en cola ({0})","Attività in coda ({0})","Tarefas na fila ({0})","대기 중인 작업 ({0})"],
    ["删除待发消息","Delete queued message","待機中のメッセージを削除","Wartende Nachricht löschen","Удалить сообщение из очереди","Supprimer le message en attente","Eliminar mensaje en cola","Elimina il messaggio in coda","Excluir mensagem na fila","대기 중인 메시지 삭제"],
    ["正在规划","Planning","計画中","Planung läuft","Планирование","Planification","Planificando","Pianificazione","Planejamento","계획 중"],
    ["坐标辅助输入模型","Coordinate assistance","座標入力アシスト","Koordinatenhilfe","Помощь с координатами","Assistance par coordonnées","Asistencia de coordenadas","Assistenza coordinate","Assistência por coordenadas","좌표 입력 보조"],
    ["只在原生控件找不到时定位紫框内的简单控件。","Locates simple controls inside the purple frame only when native lookup fails.","標準の検索で見つからない場合に、紫枠内の単純な操作部品だけを探します。","Findet einfache Bedienelemente im violetten Rahmen, wenn die native Suche fehlschlägt.","Находит простые элементы внутри фиолетовой рамки, если системный поиск их не видит.","Localise les contrôles simples dans le cadre violet si la recherche native échoue.","Localiza controles simples dentro del marco morado si falla la búsqueda nativa.","Individua i controlli semplici nel riquadro viola se la ricerca nativa non li trova.","Localiza controles simples no quadro roxo quando a busca nativa falha.","기본 검색에 실패할 때만 보라색 테두리 안의 단순한 컨트롤을 찾습니다."],
    ["辅助模型","Assist model","補助モデル","Hilfsmodell","Вспомогательная модель","Modèle d’assistance","Modelo de asistencia","Modello di assistenza","Modelo de assistência","보조 모델"],
    ["模型路径","Model path","モデルのパス","Modellpfad","Путь к модели","Chemin du modèle","Ruta del modelo","Percorso del modello","Caminho do modelo","모델 경로"],
    ["选择模型目录","Choose model folder","モデルフォルダーを選択","Modellordner auswählen","Выбрать папку модели","Choisir le dossier du modèle","Elegir carpeta del modelo","Scegli la cartella del modello","Escolher a pasta do modelo","모델 폴더 선택"],
    ["输入或选择本地权重目录","Enter or choose a local weights folder","ローカルの重みフォルダーを入力または選択","Lokalen Gewichtsordner eingeben oder auswählen","Введите или выберите папку с весами","Saisir ou choisir un dossier de poids local","Introduce o elige una carpeta local de pesos","Immetti o scegli una cartella locale dei pesi","Informe ou escolha uma pasta local de pesos","로컬 가중치 폴더를 입력하거나 선택"],
    ["需准备本地权重及 Python 环境；识别在本机运行。","Requires local weights and Python. Recognition runs on this device.","ローカルの重みと Python が必要です。認識はこの端末で行われます。","Lokale Gewichte und Python sind erforderlich. Die Erkennung läuft auf diesem Gerät.","Требуются локальные веса и Python. Распознавание выполняется на этом устройстве.","Poids locaux et Python requis. La reconnaissance s’effectue sur cet appareil.","Requiere pesos locales y Python. El reconocimiento se ejecuta en este dispositivo.","Richiede pesi locali e Python. Il riconoscimento avviene su questo dispositivo.","Requer pesos locais e Python. O reconhecimento é feito neste dispositivo.","로컬 가중치와 Python이 필요합니다. 이 기기에서 인식합니다."],
    ["一次辅助次数","Passes per lookup","1 回の検索での認識回数","Durchläufe pro Suche","Проходов на поиск","Passes par recherche","Pasadas por búsqueda","Passaggi per ricerca","Passadas por busca","검색당 인식 횟수"],
    ["次数越多耗时越长；多轮结果不一致时不会点击。识图、信息复核和验证仍走原有流程。","More passes take longer. Disagreement prevents clicks. Image inspection, information checks and verification are unchanged.","回数を増やすと時間がかかります。結果が一致しなければクリックしません。画像の確認、情報の照合、認証は従来どおりです。","Mehr Durchläufe dauern länger. Bei Widerspruch wird nicht geklickt. Bildprüfung, Informationsabgleich und Verifizierung bleiben unverändert.","Больше проходов требуют больше времени. При расхождении клика не будет. Анализ изображений, сверка и проверка не меняются.","Plus de passes prennent plus de temps. Aucun clic si les résultats divergent. L’examen des images, des informations et la vérification restent inchangés.","Más pasadas tardan más. No se hace clic si no coinciden. La revisión de imágenes, información y verificación no cambia.","Più passaggi richiedono più tempo. Nessun clic se i risultati non coincidono. L’esame delle immagini, dei dati e la verifica non cambiano.","Mais passadas levam mais tempo. Sem clique se houver divergência. A análise de imagens, a conferência e a verificação não mudam.","횟수가 많을수록 오래 걸립니다. 결과가 일치하지 않으면 클릭하지 않습니다. 이미지 분석, 정보 재확인 및 인증은 기존 방식대로 진행됩니다."],
    ["辅助识别坐标","Locating a control locally","端末で操作部品を検索中","Bedienelement wird lokal gesucht","Локальный поиск элемента","Localisation locale du contrôle","Localizando un control en el dispositivo","Ricerca locale del controllo","Localizando um controle no dispositivo","기기에서 컨트롤 찾는 중"],
    ["启用角色","Enable character","キャラクターを有効にする","Charakter aktivieren","Включить персонажа","Activer le personnage","Activar personaje","Attiva personaggio","Ativar personagem","캐릭터 활성화"],
    ["智能体记忆","Agent memory","エージェントの記憶","Agentengedächtnis","Память агента","Mémoire de l’agent","Memoria del agente","Memoria dell’agente","Memória do agente","에이전트 메모리"],
    ["关闭角色会暂停人设和智能体记忆，已保存的内容会保留。","Turning off the character pauses its persona and memory. Saved content is kept.","キャラクターを無効にすると設定と記憶の使用が止まり、保存内容は保持されます。","Beim Ausschalten werden Persona und Gedächtnis pausiert. Inhalte bleiben gespeichert.","Отключение персонажа приостанавливает профиль и память. Данные сохраняются.","La désactivation suspend le profil et la mémoire. Les données sont conservées.","Al desactivar el personaje se pausan su perfil y memoria. Se conserva lo guardado.","Disattivando il personaggio si sospendono profilo e memoria. I dati restano salvati.","Desativar o personagem pausa seu perfil e memória. O conteúdo salvo é mantido.","캐릭터를 끄면 페르소나와 메모리 사용을 중지합니다. 저장 내용은 유지됩니다."],
    ["仅整理启用后的新对话。旧对话须手动导入。","New turns are processed after activation. Import earlier conversations manually.","有効化後の会話を整理します。過去の会話は手動で読み込めます。","Neue Beiträge werden nach Aktivierung verarbeitet. Frühere Unterhaltungen können Sie importieren.","После включения обрабатываются новые реплики. Старые беседы можно импортировать вручную.","Les nouveaux échanges sont traités après activation. Importez les anciens manuellement.","Tras activarlo se procesan los nuevos turnos. Importa los anteriores manualmente.","Dopo l’attivazione si elaborano i nuovi scambi. Importa i precedenti manualmente.","Os novos turnos são processados após a ativação. Importe os anteriores manualmente.","활성화 이후의 새 대화를 정리합니다. 이전 대화는 직접 가져오세요."],
    ["每次模型请求最多注入 25K Token（人设、永久记忆和召回片段合计）。","Up to 25K tokens per request for the persona, permanent memory and recalled entries combined.","設定・永続記憶・検索結果を各リクエストで合計最大 25K トークン使用します。","Pro Anfrage insgesamt bis zu 25K Tokens für Persona, dauerhaftes Gedächtnis und Abrufe.","До 25K токенов на запрос для профиля, постоянной памяти и найденных записей суммарно.","Jusqu’à 25K jetons par requête pour le profil, la mémoire permanente et les souvenirs retrouvés.","Hasta 25K tokens por solicitud para el perfil, la memoria permanente y las entradas recuperadas.","Fino a 25K token per richiesta per profilo, memoria permanente e voci recuperate.","Até 25K tokens por solicitação para perfil, memória permanente e registros recuperados.","요청당 페르소나, 영구 메모리 및 검색 항목을 합해 최대 25K 토큰을 사용합니다."],
    ["启用角色和智能体记忆后可查看、编辑与召回记忆。","Enable the character and agent memory to view, edit and recall memories.","キャラクターと記憶を有効にすると表示・編集・検索できます。","Aktivieren Sie Charakter und Agentengedächtnis für Anzeige, Bearbeitung und Abruf.","Включите персонажа и память агента для просмотра, правки и поиска записей.","Activez le personnage et sa mémoire pour consulter, modifier et retrouver les souvenirs.","Activa el personaje y su memoria para consultar, editar y recuperar recuerdos.","Attiva il personaggio e la sua memoria per vedere, modificare e recuperare le voci.","Ative o personagem e sua memória para ver, editar e recuperar memórias.","캐릭터와 에이전트 메모리를 켜면 항목을 보고 편집하고 검색할 수 있습니다."],
    ["本地向量索引","Local vector index","ローカルベクトル索引","Lokaler Vektorindex","Локальный векторный индекс","Index vectoriel local","Índice vectorial local","Indice vettoriale locale","Índice vetorial local","로컬 벡터 인덱스"],
    ["嵌入只使用已安装的本地 Ollama 模型；未建索引的片段暂不参与召回。","Embeddings use an installed local Ollama model. Indexed entries can be recalled.","インストール済みの Ollama モデルで埋め込みを作成し、索引済みの項目を検索します。","Ein lokal installiertes Ollama-Modell erzeugt Embeddings. Indexierte Einträge sind abrufbar.","Эмбеддинги строит локальная модель Ollama. Поиск идёт по индексированным записям.","Les embeddings utilisent un modèle Ollama local. Les entrées indexées peuvent être retrouvées.","Los embeddings usan un modelo local de Ollama. Se recuperan las entradas indexadas.","Gli embedding usano un modello Ollama locale. Si recuperano le voci indicizzate.","Os embeddings usam um modelo local do Ollama. Entradas indexadas podem ser recuperadas.","설치된 Ollama 모델로 임베딩을 만들고 인덱싱된 항목을 검색합니다."],
    ["Ollama 嵌入模型","Ollama embedding model","Ollama 埋め込みモデル","Ollama-Embedding-Modell","Модель эмбеддингов Ollama","Modèle d’embedding Ollama","Modelo de embedding de Ollama","Modello di embedding Ollama","Modelo de embedding do Ollama","Ollama 임베딩 모델"],
    ["保存嵌入模型","Save embedding model","埋め込みモデルを保存","Embedding-Modell speichern","Сохранить модель эмбеддингов","Enregistrer le modèle d’embedding","Guardar modelo de embedding","Salva modello di embedding","Salvar modelo de embedding","임베딩 모델 저장"],
    ["检查并建立索引","Check and index","確認して索引を作成","Prüfen und indexieren","Проверить и индексировать","Vérifier et indexer","Comprobar e indexar","Verifica e indicizza","Verificar e indexar","확인 후 인덱싱"],
    ["索引检查完成","Index check complete","索引を確認しました","Indexprüfung abgeschlossen","Проверка индекса завершена","Vérification de l’index terminée","Comprobación del índice completada","Verifica dell’indice completata","Verificação do índice concluída","인덱스 확인 완료"],
    ["未配置本地嵌入模型","No local embedding model configured","埋め込みモデル未設定","Kein lokales Embedding-Modell eingerichtet","Локальная модель эмбеддингов не настроена","Aucun modèle local configuré","Sin modelo local configurado","Nessun modello locale configurato","Modelo local não configurado","설정된 로컬 임베딩 모델 없음"],
    ["尚未检查本地嵌入模型","Local embedding model not checked","ローカルモデル未確認","Lokales Modell noch ungeprüft","Локальная модель ещё не проверена","Modèle local à vérifier","Modelo local sin comprobar","Modello locale da verificare","Modelo local ainda não verificado","로컬 임베딩 모델 미확인"],
    ["本地嵌入模型已就绪","Local embedding model ready","ローカルモデルの準備完了","Lokales Modell bereit","Локальная модель готова","Modèle local prêt","Modelo local listo","Modello locale pronto","Modelo local pronto","로컬 임베딩 모델 준비 완료"],
    ["本地嵌入模型不可用","Local embedding model unavailable","ローカルモデルを利用できません","Lokales Modell nicht verfügbar","Локальная модель недоступна","Modèle local indisponible","Modelo local no disponible","Modello locale non disponibile","Modelo local indisponível","로컬 임베딩 모델 사용 불가"],
    ["已索引 {0} 条","Indexed entries: {0}","索引済み {0} 件","Indexierte Einträge: {0}","Записей в индексе: {0}","Entrées indexées : {0}","Entradas indexadas: {0}","Voci indicizzate: {0}","Entradas indexadas: {0}","인덱싱된 항목 {0}개"],
    ["分层召回","Layered recall","階層別の記憶検索","Gestufter Gedächtnisabruf","Послойное извлечение памяти","Rappel par niveau","Recuperación por capas","Recupero per livello","Recuperação por camada","계층별 메모리 검색"],
    ["关闭某层只影响后续请求注入，不删除、不改写记忆，也不停止记忆整理；会话记忆始终只在来源会话内召回。","Disabling a layer only affects memory injected into future requests. It does not delete or rewrite memories or stop memory processing. Session memories are recalled only in their source conversation.","層を無効にしても今後のリクエストに注入する記憶だけが対象です。記憶の削除・書き換えや整理の停止は行いません。会話メモリは元の会話内でのみ呼び出されます。","Das Deaktivieren einer Ebene betrifft nur künftig eingefügte Erinnerungen. Es löscht oder ändert keine Einträge und stoppt auch nicht deren Verarbeitung. Sitzungsnotizen werden nur in ihrer Ursprungssitzung abgerufen.","Отключение уровня влияет только на память, добавляемую в будущие запросы. Записи не удаляются и не изменяются, обработка памяти продолжается. Память сеанса используется только в исходном сеансе.","Désactiver un niveau ne change que les souvenirs injectés dans les prochaines requêtes. Cela ne supprime ni ne modifie les souvenirs et n’arrête pas leur traitement. Les souvenirs de session ne sont rappelés que dans leur session d’origine.","Desactivar un nivel solo afecta a los recuerdos incluidos en futuras solicitudes. No los elimina ni modifica, y tampoco detiene su procesamiento. Los recuerdos de sesión solo se recuperan en su conversación de origen.","Disattivare un livello modifica solo i ricordi inseriti nelle richieste future. Non elimina né cambia i ricordi e non interrompe la loro elaborazione. I ricordi di sessione vengono recuperati solo nella conversazione di origine.","Desativar um nível afeta apenas as memórias incluídas em solicitações futuras. Não exclui nem altera memórias e não interrompe o processamento. Memórias da sessão só são recuperadas na conversa de origem.","계층을 끄면 이후 요청에 주입되는 메모리만 달라집니다. 메모리를 삭제하거나 수정하지 않으며 정리도 중단하지 않습니다. 세션 메모리는 출처 세션에서만 검색됩니다."],
    ["只召回已由用户保存或确认的内容；此开关不会自动确认建议。","Only retrieve content saved or confirmed by the user. This switch never approves suggestions automatically.","ユーザーが保存または確認した内容だけを呼び出します。このスイッチで提案が自動承認されることはありません。","Es werden nur vom Nutzer gespeicherte oder bestätigte Inhalte abgerufen. Dieser Schalter bestätigt keine Vorschläge automatisch.","Извлекаются только сохранённые или подтверждённые пользователем данные. Этот переключатель не подтверждает предложения автоматически.","Seuls les éléments enregistrés ou confirmés par l’utilisateur sont rappelés. Ce réglage ne confirme jamais automatiquement les suggestions.","Solo se recupera contenido guardado o confirmado por el usuario. Este control nunca aprueba sugerencias automáticamente.","Vengono recuperati solo i contenuti salvati o confermati dall’utente. Questa opzione non approva automaticamente i suggerimenti.","Somente conteúdos salvos ou confirmados pelo usuário são recuperados. Esta opção nunca confirma sugestões automaticamente.","사용자가 저장하거나 확인한 내용만 검색합니다. 이 스위치는 제안을 자동으로 승인하지 않습니다."],
    ["长时片段","Long-term entries","長期記憶","Langzeiteinträge","Долговременные записи","Souvenirs à long terme","Recuerdos a largo plazo","Ricordi a lungo termine","Memórias de longo prazo","장기 기억 항목"],
    ["跨会话的稳定事实、偏好与决定。","Stable facts, preferences and decisions shared across conversations.","会話をまたいで保持する安定した事実・好み・決定です。","Stabile Fakten, Vorlieben und Entscheidungen über mehrere Unterhaltungen hinweg.","Устойчивые факты, предпочтения и решения для разных бесед.","Faits, préférences et décisions stables entre les conversations.","Hechos, preferencias y decisiones estables entre conversaciones.","Fatti, preferenze e decisioni stabili tra le conversazioni.","Fatos, preferências e decisões estáveis entre conversas.","대화 간에 유지되는 안정적인 사실, 선호 및 결정입니다."],
    ["短时片段","Short-term entries","短期記憶","Kurzzeiteinträge","Краткосрочные записи","Souvenirs à court terme","Recuerdos a corto plazo","Ricordi a breve termine","Memórias de curto prazo","단기 기억 항목"],
    ["近期事项，沿用现有 7 天有效期。","Recent items; the existing 7-day expiry still applies.","最近の項目です。既存の7日間の有効期限が適用されます。","Aktuelle Einträge; die bestehende Gültigkeit von 7 Tagen bleibt bestehen.","Недавние записи; действует прежний срок хранения в 7 дней.","Éléments récents ; la durée de conservation actuelle de 7 jours reste appliquée.","Elementos recientes; se mantiene el vencimiento actual de 7 días.","Elementi recenti; resta valida la scadenza attuale di 7 giorni.","Itens recentes; permanece o prazo atual de 7 dias.","최근 항목이며 기존 7일 만료 기간이 적용됩니다."],
    ["会话片段","Session entries","会話メモリ","Sitzungseinträge","Записи сеанса","Souvenirs de session","Recuerdos de sesión","Ricordi di sessione","Memórias da sessão","세션 기억 항목"],
    ["仅在记录来源的同一会话内召回。","Recalled only in the conversation where the entry originated.","記録元と同じ会話内でのみ呼び出されます。","Abruf nur in der Unterhaltung, aus der der Eintrag stammt.","Извлекается только в беседе, где была создана запись.","Rappel uniquement dans la conversation d’origine de l’entrée.","Solo se recuperan en la conversación donde se originó la entrada.","Recuperati solo nella conversazione in cui è stata creata la voce.","Recuperadas apenas na conversa de origem do registro.","항목이 생성된 출처 대화에서만 검색됩니다."],
    ["永久记忆 · 关系档案","Permanent memory · Relationships","永続記憶・関係メモ","Dauerhaftes Gedächtnis · Beziehungen","Постоянная память · Близкие люди","Mémoire permanente · Relations","Memoria permanente · Relaciones","Memoria permanente · Relazioni","Memória permanente · Relacionamentos","영구 메모리 · 관계 기록"],
    ["关系档案","Relationship notes","関係メモ","Beziehungsnotizen","Заметки о близких","Notes sur les relations","Notas de relaciones","Note sulle relazioni","Notas de relacionamento","관계 기록"],
    ["保存关系档案","Save relationship notes","関係メモを保存","Beziehungsnotizen speichern","Сохранить заметки о близких","Enregistrer les notes","Guardar notas de relaciones","Salva le note sulle relazioni","Salvar notas de relacionamento","관계 기록 저장"],
    ["片段记忆","Episodic memory","エピソード記憶","Episodisches Gedächtnis","Эпизодическая память","Mémoire épisodique","Memoria episódica","Memoria episodica","Memória episódica","일화 메모리"],
    ["来源会话","Source conversation","元の会話","Quellunterhaltung","Исходная беседа","Conversation source","Conversación de origen","Conversazione di origine","Conversa de origem","출처 대화"],
    ["导入所选会话","Import selected conversation","選択した会話を読み込む","Ausgewählte Unterhaltung importieren","Импортировать выбранную беседу","Importer la conversation sélectionnée","Importar conversación seleccionada","Importa conversazione selezionata","Importar conversa selecionada","선택한 대화 가져오기"],
    ["导入此会话的记忆？","Import memories from this conversation?","この会話の記憶を読み込みますか？","Erinnerungen dieser Unterhaltung importieren?","Импортировать память из этой беседы?","Importer les souvenirs de cette conversation ?","¿Importar recuerdos de esta conversación?","Importare i ricordi di questa conversazione?","Importar memórias desta conversa?","이 대화의 메모리를 가져올까요?"],
    ["正在整理所选会话…","Processing selected conversation…","選択した会話を整理中…","Ausgewählte Unterhaltung wird verarbeitet…","Обработка выбранной беседы…","Traitement de la conversation sélectionnée…","Procesando conversación seleccionada…","Elaborazione della conversazione selezionata…","Processando a conversa selecionada…","선택한 대화 정리 중…"],
    ["已整理所选会话","Selected conversation processed","選択した会話を整理しました","Ausgewählte Unterhaltung verarbeitet","Выбранная беседа обработана","Conversation sélectionnée traitée","Conversación seleccionada procesada","Conversazione selezionata elaborata","Conversa selecionada processada","선택한 대화 정리 완료"],
    ["刷新记忆","Refresh memories","記憶を更新","Gedächtnis aktualisieren","Обновить записи","Actualiser les souvenirs","Actualizar recuerdos","Aggiorna ricordi","Atualizar memórias","메모리 새로고침"],
    ["记忆片段","Memory entry","記憶の項目","Gedächtniseintrag","Запись памяти","Souvenir","Entrada de memoria","Voce di memoria","Registro de memória","메모리 항목"],
    ["片段内容","Entry content","項目の内容","Inhalt des Eintrags","Текст записи","Contenu du souvenir","Contenido de la entrada","Contenuto della voce","Conteúdo do registro","항목 내용"],
    ["保存片段","Save entry","項目を保存","Eintrag speichern","Сохранить запись","Enregistrer le souvenir","Guardar entrada","Salva voce","Salvar registro","항목 저장"],
    ["主模型压缩","Compress with primary model","メインモデルで圧縮","Mit Hauptmodell komprimieren","Сжать основной моделью","Compresser avec le modèle principal","Comprimir con el modelo principal","Comprimi con il modello principale","Comprimir com o modelo principal","기본 모델로 압축"],
    ["主模型正在压缩…","Primary model is compressing…","メインモデルで圧縮中…","Hauptmodell komprimiert…","Основная модель сжимает запись…","Compression par le modèle principal…","Comprimiendo con el modelo principal…","Compressione con il modello principale…","Comprimindo com o modelo principal…","기본 모델로 압축 중…"],
    ["压缩完成，原文已保留","Compressed. Original retained.","圧縮しました。原文は保持されています。","Komprimiert. Original wurde behalten.","Запись сжата. Исходный текст сохранён.","Compression terminée. Texte original conservé.","Compresión completada. Se conserva el original.","Compressione completata. Originale conservato.","Compressão concluída. Original mantido.","압축 완료. 원문을 보관했습니다."],
    ["查看压缩原文","View original text","原文を表示","Originaltext anzeigen","Показать исходный текст","Voir le texte original","Ver texto original","Mostra il testo originale","Ver texto original","원문 보기"],
    ["删除片段","Delete entry","項目を削除","Eintrag löschen","Удалить запись","Supprimer le souvenir","Eliminar entrada","Elimina voce","Excluir registro","항목 삭제"],
    ["删除记忆片段？","Delete this memory entry?","この記憶を削除しますか？","Diesen Gedächtniseintrag löschen?","Удалить эту запись?","Supprimer ce souvenir ?","¿Eliminar esta entrada de memoria?","Eliminare questa voce di memoria?","Excluir este registro de memória?","이 메모리 항목을 삭제할까요?"],
    ["旧版记忆（只读）","Legacy memory (read-only)","旧版の記憶（読み取り専用）","Früheres Gedächtnis (schreibgeschützt)","Старая память (только чтение)","Ancienne mémoire (lecture seule)","Memoria anterior (solo lectura)","Memoria precedente (sola lettura)","Memória antiga (somente leitura)","이전 메모리 (읽기 전용)"],
    ["原有 Markdown 已保留，仅供查看，不会自动注入。","Existing Markdown is kept for reference.","従来の Markdown は閲覧用に保存されています。","Bestehendes Markdown bleibt zum Nachlesen erhalten.","Прежний Markdown сохранён для просмотра.","Le Markdown existant reste accessible en consultation.","El Markdown anterior se conserva para consulta.","Il Markdown esistente resta disponibile per consultazione.","O Markdown existente é mantido para consulta.","기존 Markdown은 참고용으로 보관됩니다."],
    ["待确认的永久记忆","Permanent memory suggestions","確認待ちの永続記憶","Vorschläge für dauerhaftes Gedächtnis","Предложения для постоянной памяти","Suggestions de mémoire permanente","Sugerencias de memoria permanente","Suggerimenti per la memoria permanente","Sugestões de memória permanente","영구 메모리 제안"],
    ["确认为永久记忆","Confirm permanent memory","永続記憶として承認","Als dauerhaftes Gedächtnis bestätigen","Подтвердить в постоянной памяти","Confirmer en mémoire permanente","Confirmar como memoria permanente","Conferma in memoria permanente","Confirmar como memória permanente","영구 메모리로 확인"],
    ["忽略建议","Dismiss suggestion","提案を却下","Vorschlag verwerfen","Отклонить предложение","Ignorer la suggestion","Descartar sugerencia","Ignora suggerimento","Dispensar sugestão","제안 무시"],
    ["已确认永久记忆","Permanent memory confirmed","永続記憶を承認しました","Dauerhafter Eintrag bestätigt","Постоянная запись подтверждена","Mémoire permanente confirmée","Memoria permanente confirmada","Memoria permanente confermata","Memória permanente confirmada","영구 메모리 확인 완료"],
    ["已忽略建议","Suggestion dismissed","提案を却下しました","Vorschlag verworfen","Предложение отклонено","Suggestion ignorée","Sugerencia descartada","Suggerimento ignorato","Sugestão dispensada","제안을 무시했습니다"],
    ["未知来源会话","Unknown source conversation","元の会話が不明","Unbekannte Quellunterhaltung","Исходная беседа неизвестна","Conversation source inconnue","Conversación de origen desconocida","Conversazione di origine sconosciuta","Conversa de origem desconhecida","알 수 없는 출처 대화"],
    ["来源：","Source:","出典：","Quelle:","Источник:","Source :","Origen:","Origine:","Origem:","출처:"],
    ["已失效","Inactive","無効","Inaktiv","Неактивна","Inactive","Inactiva","Inattiva","Inativo","비활성"],
    ["长时记忆","Long-term memory","長期記憶","Langzeitgedächtnis","Долговременная память","Mémoire à long terme","Memoria a largo plazo","Memoria a lungo termine","Memória de longo prazo","장기 메모리"],
    ["短时记忆","Short-term memory","短期記憶","Kurzzeitgedächtnis","Кратковременная память","Mémoire à court terme","Memoria a corto plazo","Memoria a breve termine","Memória de curto prazo","단기 메모리"],
    ["会话记忆","Session memory","会話の記憶","Sitzungsgedächtnis","Память сеанса","Mémoire de la session","Memoria de sesión","Memoria della sessione","Memória da sessão","세션 메모리"],
    ["用量","Usage","使用量","Verbrauch","Использование","Utilisation","Uso","Utilizzo","Uso","사용량"],
    ["每日用量","Daily usage","日別使用量","Tagesverbrauch","Расход по дням","Utilisation quotidienne","Uso diario","Utilizzo giornaliero","Uso diário","일별 사용량"],
    ["按本机日期汇总模型请求和 Token 用量。","Model requests and token usage by local date.","モデルへのリクエストとトークン使用量を端末の日付ごとに集計します。","Modellanfragen und Tokenverbrauch nach lokalem Datum.","Запросы к моделям и расход токенов по местной дате.","Requêtes aux modèles et utilisation des jetons par date locale.","Solicitudes a los modelos y uso de tokens por fecha local.","Richieste ai modelli e uso dei token per data locale.","Solicitações aos modelos e uso de tokens por data local.","기기의 날짜를 기준으로 모델 요청 수와 토큰 사용량을 집계합니다."],
    ["用量趋势","Usage over time","使用量の推移","Verbrauch im Zeitverlauf","Динамика расхода","Évolution de l’utilisation","Evolución del uso","Andamento dell’utilizzo","Evolução do uso","사용량 추이"],
    ["时间范围","Date range","期間","Zeitraum","Период","Période","Intervalo de fechas","Intervallo di date","Período","기간"],
    ["最近 7 天","Last 7 days","過去7日間","Letzte 7 Tage","Последние 7 дней","7 derniers jours","Últimos 7 días","Ultimi 7 giorni","Últimos 7 dias","최근 7일"],
    ["最近 30 天","Last 30 days","過去30日間","Letzte 30 Tage","Последние 30 дней","30 derniers jours","Últimos 30 días","Ultimi 30 giorni","Últimos 30 dias","최근 30일"],
    ["图表类型","Chart type","グラフの種類","Diagrammtyp","Тип диаграммы","Type de graphique","Tipo de gráfico","Tipo di grafico","Tipo de gráfico","차트 유형"],
    ["柱形图","Bar chart","棒グラフ","Säulendiagramm","Столбчатая диаграмма","Graphique en colonnes","Gráfico de columnas","Grafico a colonne","Gráfico de colunas","막대 차트"],
    ["折线图","Line chart","折れ線グラフ","Liniendiagramm","Линейный график","Graphique en courbes","Gráfico de líneas","Grafico a linee","Gráfico de linhas","꺾은선 차트"],
    ["缓存读取","Cache reads","キャッシュ読み取り","Cache-Lesezugriffe","Чтение из кеша","Lectures du cache","Lecturas de caché","Letture dalla cache","Leituras do cache","캐시 읽기"],
    ["请求数","Requests","リクエスト数","Anfragen","Число запросов","Requêtes","Solicitudes","Richieste","Solicitações","요청 수"],
    ["未上报","Not reported","未報告","Nicht gemeldet","Нет данных","Non déclaré","No informado","Non riportato","Não informado","미보고"],
    ["部分上报","Partially reported","一部のみ報告","Teilweise gemeldet","Частичные данные","Données partielles","Datos parciales","Dati parziali","Dados parciais","일부 보고됨"],
    ["已上报：{0}/{1} 次请求","Reported for {0}/{1} requests","報告済み：{0}/{1} 件","Für {0}/{1} Anfragen gemeldet","Данные по {0}/{1} запросам","Données pour {0}/{1} requêtes","Datos de {0}/{1} solicitudes","Dati per {0}/{1} richieste","Dados de {0}/{1} solicitações","요청 {0}/{1}건에서 보고됨"],
    ["单日明细","Day details","日別の詳細","Tagesdetails","Сведения за день","Détail de la journée","Detalle del día","Dettagli del giorno","Detalhes do dia","일별 상세"],
    ["模型明细","Usage by model","モデル別の詳細","Verbrauch nach Modell","Расход по моделям","Utilisation par modèle","Uso por modelo","Utilizzo per modello","Uso por modelo","모델별 사용량"],
    ["已固定","Pinned","固定済み","Angeheftet","Закреплено","Épinglé","Fijado","Fissato","Fixado","고정됨"],
    ["选择一天查看模型与缓存数据。","Select a day to see model and cache data.","日付を選ぶとモデルとキャッシュのデータが表示されます。","Einen Tag auswählen, um Modell- und Cache-Daten zu sehen.","Выберите день, чтобы увидеть данные по моделям и кешу.","Sélectionnez un jour pour consulter les données des modèles et du cache.","Selecciona un día para ver los datos de los modelos y la caché.","Seleziona un giorno per vedere i dati dei modelli e della cache.","Selecione um dia para ver os dados dos modelos e do cache.","날짜를 선택하면 모델과 캐시 데이터를 볼 수 있습니다."],
    ["当日没有记录到请求。","No requests were recorded on this day.","この日のリクエスト記録はありません。","Für diesen Tag sind keine Anfragen erfasst.","В этот день не зафиксировано запросов.","Aucune requête n’a été enregistrée ce jour-là.","No se registraron solicitudes ese día.","Nessuna richiesta registrata in questo giorno.","Nenhuma solicitação foi registrada neste dia.","이 날짜에 기록된 요청이 없습니다."],
    ["当日尚未开始记录。","Recording had not started on this day.","この日はまだ記録が始まっていません。","An diesem Tag hatte die Erfassung noch nicht begonnen.","В этот день учёт ещё не начался.","L’enregistrement n’avait pas encore commencé ce jour-là.","Ese día aún no había empezado el registro.","La registrazione non era ancora iniziata quel giorno.","O registro ainda não havia começado neste dia.","이 날짜에는 아직 기록이 시작되지 않았습니다."],
    ["其中 {0} 次请求使用配置的模型名称归类。","{0} requests were grouped under the configured model name.","{0} 件のリクエストを設定上のモデル名で集計しました。","{0} Anfragen wurden dem konfigurierten Modellnamen zugeordnet.","Для {0} запросов использовано имя модели из настроек.","{0} requêtes ont été regroupées sous le nom de modèle configuré.","Se agruparon {0} solicitudes por el nombre de modelo configurado.","{0} richieste sono state raggruppate con il nome di modello configurato.","{0} solicitações foram agrupadas pelo nome de modelo configurado.","요청 {0}건은 설정된 모델 이름으로 집계되었습니다."],
    ["有请求记录，但服务商未上报输入或输出 Token。","Requests were recorded, but providers did not report input or output tokens.","リクエストの記録はありますが、入出力トークンは報告されていません。","Anfragen wurden erfasst, aber Anbieter haben keine Ein- oder Ausgabetokens gemeldet.","Запросы зафиксированы, но провайдеры не сообщили число входных или выходных токенов.","Des requêtes ont été enregistrées, mais les fournisseurs n’ont déclaré aucun jeton d’entrée ou de sortie.","Se registraron solicitudes, pero los proveedores no informaron de tokens de entrada ni de salida.","Sono state registrate richieste, ma i provider non hanno riportato token in ingresso o in uscita.","Foram registradas solicitações, mas os provedores não informaram tokens de entrada ou de saída.","요청은 기록되었지만 공급자가 입력 또는 출력 토큰을 보고하지 않았습니다."],
    ["悬停或按 Tab 进入图表，再用 ←/→ 查看。点击或按 Enter 固定明细，按 Esc 关闭。","Hover, or press Tab into the chart and use ←/→ to inspect. Click or press Enter to pin, and press Esc to close.","マウスを重ねるか、Tab でグラフに移動して ←/→ で確認できます。クリックまたは Enter で固定し、Esc で閉じます。","Mit der Maus darüberfahren oder per Tab zum Diagramm wechseln und mit ←/→ navigieren. Klick oder Enter heftet an, Esc schließt.","Наведите указатель или нажмите Tab и используйте ←/→. Щелчок или Enter закрепляет сведения, Esc закрывает.","Survolez le graphique ou accédez-y avec Tab, puis utilisez ←/→. Cliquez ou appuyez sur Enter pour épingler, sur Esc pour fermer.","Pasa el puntero sobre el gráfico o entra con Tab y usa ←/→. Haz clic o pulsa Enter para fijar y Esc para cerrar.","Passa il puntatore sul grafico oppure raggiungilo con Tab e usa ←/→. Fai clic o premi Enter per fissare ed Esc per chiudere.","Passe o mouse sobre o gráfico ou pressione Tab e use ←/→. Clique ou pressione Enter para fixar e Esc para fechar.","차트에 마우스를 올리거나 Tab으로 이동한 뒤 ←/→ 키를 사용하세요. 클릭하거나 Enter를 눌러 고정하고 Esc로 닫습니다."],
    ["可横向滚动查看更多日期。","Scroll sideways to see more dates.","横にスクロールすると他の日付も表示できます。","Horizontal scrollen, um weitere Tage zu sehen.","Прокрутите по горизонтали, чтобы увидеть другие даты.","Faites défiler horizontalement pour voir d’autres dates.","Desplázate horizontalmente para ver más fechas.","Scorri in orizzontale per vedere altre date.","Role horizontalmente para ver mais datas.","가로로 스크롤하면 더 많은 날짜를 볼 수 있습니다."],
    ["按新版开始记录的请求统计，不补记旧会话。缓存读取和写入已计入输入合计。","Only requests recorded since this feature began are included. Cache reads and writes are already included in total input.","この機能の開始後に記録されたリクエストのみを集計します。キャッシュの読み取りと書き込みは入力合計に含まれます。","Nur seit Einführung dieser Funktion erfasste Anfragen zählen. Cache-Lese- und Schreibzugriffe sind in der Eingabesumme enthalten.","Учитываются запросы, записанные с момента появления этой функции. Чтение из кеша и запись в него уже входят в общий ввод.","Seules les requêtes enregistrées depuis le lancement de cette fonction sont comptées. Les lectures et écritures du cache sont déjà incluses dans le total des entrées.","Solo se incluyen solicitudes registradas desde que se activó esta función. Las lecturas y escrituras de caché están incluidas en la entrada total.","Sono incluse solo le richieste registrate da quando è attiva questa funzione. Le letture e scritture della cache sono già incluse nel totale in ingresso.","Só entram solicitações registradas desde a ativação deste recurso. Leituras e gravações no cache já estão incluídas no total de entrada.","이 기능이 시작된 이후 기록된 요청만 포함됩니다. 캐시 읽기와 쓰기는 이미 입력 합계에 포함됩니다."],
    ["「—」表示服务商未上报；部分上报时只合计已知值。","‘—’ means not reported by the provider. Partial totals include only known values.","「—」はプロバイダーが未報告であることを示します。一部だけが報告された場合は既知の値だけを集計します。","„—“ bedeutet, dass der Anbieter keinen Wert gemeldet hat. Teilsummen enthalten nur bekannte Werte.","«—» означает, что провайдер не сообщил значение. В частичных итогах учтены только известные значения.","« — » signifie que le fournisseur n’a pas déclaré la donnée. Les totaux partiels n’incluent que les valeurs connues.","«—» indica que el proveedor no facilitó el dato. Los totales parciales solo incluyen los valores conocidos.","«—» indica un dato non riportato dal provider. I totali parziali includono solo i valori noti.","«—» indica que o provedor não informou o dado. Os totais parciais incluem apenas valores conhecidos.","‘—’는 공급자가 보고하지 않은 값입니다. 일부만 보고된 경우 확인된 값만 합산합니다."],
    ["正在读取用量…","Loading usage…","使用量を読み込み中…","Verbrauch wird geladen…","Загрузка данных о расходе…","Chargement de l’utilisation…","Cargando el uso…","Caricamento dell’utilizzo…","Carregando o uso…","사용량을 불러오는 중…"],
    ["暂无用量记录","No usage recorded yet","使用量の記録はありません","Noch kein Verbrauch erfasst","Расход пока не зафиксирован","Aucune utilisation enregistrée","Aún no hay registros de uso","Nessun utilizzo registrato","Sem registros de uso","사용량 기록 없음"],
    ["所选时段没有记录到模型请求。","No model requests were recorded in this range.","選択した期間にはモデルへのリクエスト記録がありません。","Im gewählten Zeitraum sind keine Modellanfragen erfasst.","За выбранный период запросы к моделям не зафиксированы.","Aucune requête aux modèles n’a été enregistrée sur cette période.","No se registraron solicitudes a modelos en el intervalo seleccionado.","Nessuna richiesta ai modelli è stata registrata nell’intervallo selezionato.","Nenhuma solicitação a modelos foi registrada no período selecionado.","선택한 기간에 기록된 모델 요청이 없습니다."],
    ["无法读取用量","Could not load usage","使用量を読み込めませんでした","Verbrauch konnte nicht geladen werden","Не удалось загрузить данные о расходе","Impossible de charger l’utilisation","No se pudo cargar el uso","Impossibile caricare l’utilizzo","Não foi possível carregar o uso","사용량을 불러올 수 없음"],
    ["请重试以刷新本机用量记录。","Try again to refresh local usage records.","再試行して端末の使用量の記録を更新してください。","Erneut versuchen, um lokale Verbrauchsdaten zu aktualisieren.","Повторите попытку, чтобы обновить локальные данные о расходе.","Réessayez pour actualiser les données d’utilisation locales.","Vuelve a intentarlo para actualizar los registros locales.","Riprova per aggiornare i dati locali di utilizzo.","Tente novamente para atualizar os registros locais de uso.","로컬 사용량 기록을 새로 고치려면 다시 시도하세요."],
    ["预制会话组","Session groups","会話グループ","Konversationsgruppen","Группы бесед","Groupes de conversations","Grupos de conversaciones","Gruppi di conversazioni","Grupos de conversas","대화 그룹"],
    ["会话组","Conversation groups","会話グループ一覧","Gesprächsgruppen","Группы диалогов","Groupes de discussions","Grupos de chats","Gruppi di chat","Grupos de bate-papo","대화 그룹 목록"],
    ["管理 Work、Code 和自定义会话组。","Manage Work, Code and custom groups.","Work、Code とカスタムグループを管理します。","Work, Code und eigene Gruppen verwalten.","Управляйте группами Work, Code и своими группами.","Gérez Work, Code et vos groupes personnalisés.","Gestiona Work, Code y los grupos personalizados.","Gestisci Work, Code e i gruppi personalizzati.","Gerencie Work, Code e grupos personalizados.","Work, Code 및 사용자 지정 그룹을 관리합니다."],
    ["返回助手","Back to Assistant","アシスタントに戻る","Zurück zum Assistenten","Назад к ассистенту","Retour à l’assistant","Volver al asistente","Torna all’assistente","Voltar ao assistente","어시스턴트로 돌아가기"],
    ["内置会话组","Built-in groups","組み込みグループ","Integrierte Gruppen","Встроенные группы","Groupes intégrés","Grupos integrados","Gruppi integrati","Grupos integrados","기본 그룹"],
    ["自定义会话组","Custom session groups","カスタム会話グループ","Eigene Konversationsgruppen","Свои группы бесед","Groupes personnalisés","Grupos personalizados","Gruppi personalizzati","Grupos personalizados","사용자 지정 그룹"],
    ["每个会话组有独立的历史和基础提示词。","Each group has its own history and base prompt.","各グループには固有の履歴と基本プロンプトがあります。","Jede Gruppe hat einen eigenen Verlauf und Basisprompt.","У каждой группы свой журнал и базовый промпт.","Chaque groupe a son historique et son prompt de base.","Cada grupo tiene su historial y prompt base.","Ogni gruppo ha una cronologia e un prompt di base propri.","Cada grupo tem seu histórico e prompt base.","그룹마다 별도의 기록과 기본 프롬프트가 있습니다."],
    ["还没有自定义会话组。","No custom groups yet.","カスタムグループはまだありません。","Noch keine eigenen Gruppen.","Своих групп пока нет.","Aucun groupe personnalisé pour le moment.","Aún no hay grupos personalizados.","Non ci sono ancora gruppi personalizzati.","Ainda não há grupos personalizados.","아직 사용자 지정 그룹이 없습니다."],
    ["新建会话组","New session group","会話グループを作成","Neue Konversationsgruppe","Новая группа бесед","Nouveau groupe de conversations","Nuevo grupo de conversaciones","Nuovo gruppo di conversazioni","Novo grupo de conversas","새 대화 그룹"],
    ["AI 创建会话组","Draft a group with AI","AI でグループ案を作成","Gruppe mit KI entwerfen","Создать черновик группы с ИИ","Créer un groupe avec l’IA","Crear grupo con IA","Crea un gruppo con l’IA","Criar grupo com IA","AI로 그룹 초안 만들기"],
    ["编辑会话组","Edit session group","会話グループを編集","Konversationsgruppe bearbeiten","Изменить группу бесед","Modifier le groupe de conversations","Editar grupo de conversaciones","Modifica gruppo di conversazioni","Editar grupo de conversas","대화 그룹 편집"],
    ["删除会话组","Delete session group","会話グループを削除","Konversationsgruppe löschen","Удалить группу бесед","Supprimer le groupe de conversations","Eliminar grupo de conversaciones","Elimina gruppo di conversazioni","Excluir grupo de conversas","대화 그룹 삭제"],
    ["删除会话组？","Delete this session group?","この会話グループを削除しますか？","Diese Konversationsgruppe löschen?","Удалить эту группу бесед?","Supprimer ce groupe de conversations ?","¿Eliminar este grupo de conversaciones?","Eliminare questo gruppo di conversazioni?","Excluir este grupo de conversas?","이 대화 그룹을 삭제할까요?"],
    ["组内会话将移至 Work，不会删除聊天记录。","This group’s conversations will move to Work. No history will be deleted.","会話は Work に移動され、履歴は削除されません。","Die Gespräche werden nach Work verschoben. Der Verlauf bleibt erhalten.","Беседы будут перенесены в Work, история сохранится.","Les conversations seront déplacées vers Work, sans supprimer l’historique.","Las conversaciones pasarán a Work sin borrar el historial.","Le conversazioni passeranno a Work senza eliminare la cronologia.","As conversas irão para Work sem apagar o histórico.","대화는 Work으로 이동하며 기록은 삭제되지 않습니다."],
    ["返回会话组列表","Back to session groups","会話グループ一覧に戻る","Zurück zur Gruppenliste","Назад к списку групп","Retour aux groupes de conversations","Volver a la lista de grupos","Torna all’elenco dei gruppi","Voltar à lista de grupos","대화 그룹 목록으로 돌아가기"],
    ["会话组需求","What should this group do?","このグループの用途","Wofür ist diese Gruppe gedacht?","Для чего нужна эта группа?","À quoi doit servir ce groupe ?","¿Para qué sirve este grupo?","A cosa serve questo gruppo?","Para que serve este grupo?","이 그룹의 용도는 무엇인가요?"],
    ["例如：整理读书笔记，最后附上待核实的问题","Example: organize reading notes and list questions to verify.","例：読書メモを整理し、確認が必要な点を最後に列挙する","Beispiel: Lesenotizen ordnen und offene Fragen auflisten.","Например: упорядочить заметки о прочитанном и перечислить вопросы для проверки.","Exemple : organiser les notes de lecture et lister les questions à vérifier.","Ejemplo: organiza las notas de lectura y enumera las preguntas por verificar.","Esempio: organizza le note di lettura ed elenca le domande da verificare.","Exemplo: organize notas de leitura e liste as questões a verificar.","예: 독서 노트를 정리하고 확인할 질문을 마지막에 나열하세요."],
    ["生成草稿","Generate draft","下書きを生成","Entwurf erstellen","Создать черновик","Générer un brouillon","Generar borrador","Genera bozza","Gerar rascunho","초안 생성"],
    ["停止生成","Stop generating","生成を停止","Generierung stoppen","Остановить генерацию","Arrêter la génération","Detener generación","Interrompi generazione","Parar geração","생성 중지"],
    ["会话组名称","Group name","グループ名","Gruppenname","Название группы","Nom du groupe","Nombre del grupo","Nome del gruppo","Nome do grupo","그룹 이름"],
    ["描述（可选）","Description (optional)","説明（任意）","Beschreibung (optional)","Описание (необязательно)","Description (facultative)","Descripción (opcional)","Descrizione (facoltativa)","Descrição (opcional)","설명(선택 사항)"],
    ["基础提示词","Base prompt","基本プロンプト","Basisprompt","Базовый промпт","Prompt de base","Prompt base","Prompt di base","Prompt base","기본 프롬프트"],
    ["保存会话组","Save session group","会話グループを保存","Konversationsgruppe speichern","Сохранить группу бесед","Enregistrer le groupe de conversations","Guardar grupo de conversaciones","Salva gruppo di conversazioni","Salvar grupo de conversas","대화 그룹 저장"],
    ["此名称会显示在会话组切换菜单里。","This name appears in the group switcher.","この名前はグループ切替メニューに表示されます。","Dieser Name erscheint im Gruppenmenü.","Это имя появится в меню групп.","Ce nom apparaît dans le menu des groupes.","Este nombre aparece en el selector de grupos.","Il nome compare nel menu dei gruppi.","Este nome aparece no seletor de grupos.","이 이름은 그룹 전환 메뉴에 표시됩니다."],
    ["只应用于这个会话组，不会修改角色、全局规则或工具权限。","Applies only to this group. Does not change the character, global rules, or tool permissions.","このグループにのみ適用され、キャラクター、全体ルール、ツールの権限は変わりません。","Gilt nur für diese Gruppe. Charakter, globale Regeln und Werkzeugrechte bleiben unverändert.","Действует только для этой группы, не меняя персонажа, общие правила или права инструментов.","S’applique uniquement à ce groupe, sans modifier le personnage, les règles globales ni les droits des outils.","Solo se aplica a este grupo, sin cambiar el personaje, las reglas globales ni los permisos de las herramientas.","Vale solo per questo gruppo, senza modificare il personaggio, le regole globali o i permessi degli strumenti.","Vale apenas para este grupo, sem alterar o personagem, as regras globais ou as permissões das ferramentas.","이 그룹에만 적용되며 캐릭터, 전역 규칙 및 도구 권한은 변경하지 않습니다."],
    ["已停止生成会话组草稿。","Group draft generation stopped.","グループの下書き生成を停止しました。","Erstellung des Gruppenentwurfs gestoppt.","Создание черновика группы остановлено.","La création du brouillon de groupe a été arrêtée.","Se detuvo la generación del borrador del grupo.","La generazione della bozza del gruppo è stata interrotta.","A geração do rascunho do grupo foi interrompida.","그룹 초안 생성을 중지했습니다."],
    ["请填写有效的会话组需求。","Describe what this group should do.","グループの用途を入力してください。","Beschreiben Sie den Zweck dieser Gruppe.","Опишите назначение группы.","Décrivez à quoi doit servir ce groupe.","Describe para qué sirve este grupo.","Descrivi lo scopo del gruppo.","Descreva a finalidade deste grupo.","그룹의 용도를 입력하세요."],
    ["替换会话组草稿？","Replace the group draft?","グループの下書きを置き換えますか？","Gruppenentwurf ersetzen?","Заменить черновик группы?","Remplacer le brouillon du groupe ?","¿Reemplazar el borrador del grupo?","Sostituire la bozza del gruppo?","Substituir o rascunho do grupo?","그룹 초안을 바꿀까요?"],
    ["新生成的草稿将替换当前表单内容。","The new draft will replace the current form contents.","新しい下書きで現在の入力内容が置き換わります。","Der neue Entwurf ersetzt die aktuellen Eingaben.","Новый черновик заменит содержимое формы.","Le nouveau brouillon remplacera le contenu actuel du formulaire.","El nuevo borrador sustituirá el contenido del formulario.","La nuova bozza sostituirà i dati attuali del modulo.","O novo rascunho substituirá o conteúdo atual do formulário.","새 초안이 현재 입력한 내용을 대체합니다."],
    ["正在生成会话组草稿…","Generating a session group draft…","会話グループの下書きを生成中…","Konversationsgruppe wird entworfen…","Создаётся черновик группы…","Création du brouillon du groupe…","Generando borrador del grupo…","Generazione della bozza del gruppo…","Gerando rascunho do grupo…","대화 그룹 초안을 생성하는 중…"],
    ["草稿已生成。你可以修改，保存后才会生效。","Draft ready. You can edit it, then save to apply it.","下書きができました。編集して保存すると有効になります。","Der Entwurf ist bereit. Sie können ihn bearbeiten und dann speichern.","Черновик готов. Его можно изменить и сохранить.","Brouillon prêt. Vous pouvez le modifier, puis l’enregistrer pour l’appliquer.","Borrador listo. Puedes editarlo y guardarlo para aplicarlo.","Bozza pronta. Puoi modificarla e salvarla per applicarla.","Rascunho pronto. Você pode editá-lo e salvá-lo para aplicar.","초안이 준비되었습니다. 수정 후 저장하면 적용됩니다."],
    ["请填写会话组名称和基础提示词。","Enter a group name and base prompt.","グループ名と基本プロンプトを入力してください。","Gruppennamen und Basisprompt eingeben.","Введите название группы и базовый промпт.","Saisissez un nom de groupe et un prompt de base.","Introduce un nombre de grupo y un prompt base.","Inserisci un nome per il gruppo e un prompt di base.","Insira um nome de grupo e um prompt base.","그룹 이름과 기본 프롬프트를 입력하세요."],
    ["自定义会话组数量已达上限。","You’ve reached the custom group limit.","カスタムグループ数の上限に達しました。","Die maximale Anzahl eigener Gruppen ist erreicht.","Достигнут лимит своих групп.","Vous avez atteint la limite de groupes personnalisés.","Has alcanzado el límite de grupos personalizados.","Hai raggiunto il limite di gruppi personalizzati.","Você atingiu o limite de grupos personalizados.","사용자 지정 그룹 한도에 도달했습니다."],
    ["已存在同名会话组。","A group with that name already exists.","同じ名前のグループが既にあります。","Eine Gruppe mit diesem Namen existiert bereits.","Группа с таким названием уже есть.","Un groupe porte déjà ce nom.","Ya existe un grupo con ese nombre.","Esiste già un gruppo con questo nome.","Já existe um grupo com esse nome.","이 이름의 그룹이 이미 있습니다."],
    ["会话组已保存","Session group saved","会話グループを保存しました","Konversationsgruppe gespeichert","Группа бесед сохранена","Groupe de conversations enregistré","Grupo de conversaciones guardado","Gruppo di conversazioni salvato","Grupo de conversas salvo","대화 그룹을 저장했습니다"],
    ["主模型返回的会话组格式无效，请重试。","The primary model returned an invalid group draft. Try again.","メインモデルから無効な下書きが返されました。再試行してください。","Das Hauptmodell hat einen ungültigen Entwurf zurückgegeben. Erneut versuchen.","Основная модель вернула неверный черновик. Повторите попытку.","Le modèle principal a renvoyé un brouillon invalide. Réessayez.","El modelo principal devolvió un borrador no válido. Inténtalo de nuevo.","Il modello principale ha restituito una bozza non valida. Riprova.","O modelo principal retornou um rascunho inválido. Tente novamente.","주 모델이 올바르지 않은 초안을 반환했습니다. 다시 시도하세요."],
    ["会话组草稿生成超时，请重试。","Generating the group draft timed out. Try again.","下書きの生成がタイムアウトしました。再試行してください。","Die Entwurfserstellung dauerte zu lange. Erneut versuchen.","Время создания черновика истекло. Повторите попытку.","Le délai de création du brouillon a expiré. Réessayez.","Se agotó el tiempo para generar el borrador. Inténtalo de nuevo.","Tempo scaduto durante la generazione della bozza. Riprova.","O tempo para gerar o rascunho se esgotou. Tente novamente.","초안 생성 시간이 초과되었습니다. 다시 시도하세요."],
    ["已有会话组草稿正在生成。","A group draft is already being generated.","既にグループの下書きを生成中です。","Ein Gruppenentwurf wird bereits erstellt.","Черновик группы уже создаётся.","Un brouillon de groupe est déjà en cours de création.","Ya se está generando un borrador de grupo.","È già in corso la generazione di una bozza di gruppo.","Já há um rascunho de grupo sendo gerado.","이미 그룹 초안을 생성 중입니다."],
    ["无法生成会话组草稿，请检查主模型配置后重试。","Could not generate the draft. Check your primary model and try again.","下書きを生成できませんでした。メインモデルの設定を確認して再試行してください。","Entwurf konnte nicht erstellt werden. Hauptmodell prüfen und erneut versuchen.","Не удалось создать черновик. Проверьте основную модель и повторите попытку.","Impossible de créer le brouillon. Vérifiez le modèle principal, puis réessayez.","No se pudo crear el borrador. Revisa el modelo principal e inténtalo de nuevo.","Impossibile creare la bozza. Controlla il modello principale e riprova.","Não foi possível gerar o rascunho. Verifique o modelo principal e tente novamente.","초안을 생성하지 못했습니다. 주 모델 설정을 확인하고 다시 시도하세요."],
    ["离开后，本次修改不会保存。","Your changes won’t be saved if you leave.","離れると変更は保存されません。","Beim Verlassen werden Änderungen nicht gespeichert.","При выходе изменения не сохранятся.","Si vous quittez, vos modifications ne seront pas enregistrées.","Si sales, no se guardarán los cambios.","Se esci, le modifiche non verranno salvate.","Se você sair, as alterações não serão salvas.","나가면 변경 사항이 저장되지 않습니다."],
    ["自定义 AI 规则","Custom AI rules","カスタム AI ルール","Eigene KI-Regeln","Свои правила для ИИ","Règles IA personnalisées","Reglas de IA personalizadas","Regole IA personalizzate","Regras de IA personalizadas","사용자 지정 AI 규칙"],
    ["已启用的规则应用于所有会话组；越靠下的规则优先级越高。","Enabled rules apply to all groups. Rules lower in the list take precedence.","有効なルールはすべてのグループに適用され、一覧の下にあるルールが優先されます。","Aktive Regeln gelten für alle Gruppen. Weiter unten stehende Regeln haben Vorrang.","Включённые правила действуют во всех группах. Правила ниже в списке имеют приоритет.","Les règles actives s’appliquent à tous les groupes. Celles en bas de la liste sont prioritaires.","Las reglas activas se aplican a todos los grupos. Las de más abajo tienen prioridad.","Le regole attive valgono per tutti i gruppi. Quelle più in basso hanno la precedenza.","As regras ativas valem para todos os grupos. As que estão mais abaixo têm prioridade.","활성 규칙은 모든 그룹에 적용되며 목록 아래쪽의 규칙이 우선합니다."],
    ["请填写规则内容。","Enter the rule text.","ルールの内容を入力してください。","Regeltext eingeben.","Введите текст правила.","Saisissez le texte de la règle.","Introduce el texto de la regla.","Inserisci il testo della regola.","Insira o texto da regra.","규칙 내용을 입력하세요."],
    ["规则数量已达上限。","You’ve reached the rule limit.","ルール数の上限に達しました。","Die maximale Regelanzahl ist erreicht.","Достигнут лимит правил.","Vous avez atteint la limite de règles.","Has alcanzado el límite de reglas.","Hai raggiunto il limite di regole.","Você atingiu o limite de regras.","규칙 한도에 도달했습니다."],
    ["请等待当前保存完成。","Wait for the current save to finish.","保存が完了するまでお待ちください。","Warten, bis der Speichervorgang abgeschlossen ist.","Дождитесь завершения сохранения.","Attendez la fin de l’enregistrement en cours.","Espera a que termine el guardado actual.","Attendi il termine del salvataggio in corso.","Aguarde a conclusão do salvamento atual.","현재 저장이 끝날 때까지 기다리세요."],
    ["可按服务商的模型规格选择；实际输入还会为输出预留空间。", "Choose limits based on the provider’s model specifications. Some context is reserved for output.", "サービスのモデル仕様に合わせて指定してください。出力用の領域も確保されます。", "Grenzwerte anhand der Modellspezifikationen des Anbieters wählen. Ein Teil des Kontexts bleibt für die Ausgabe reserviert.", "Укажите лимиты по спецификации модели. Часть контекста резервируется для ответа.", "Choisissez les limites selon la fiche du modèle. Une partie du contexte est réservée à la sortie.", "Elige los límites según las especificaciones del modelo. Se reserva parte del contexto para la salida.", "Scegli i limiti in base alle specifiche del modello. Parte del contesto è riservata all’output.", "Escolha os limites conforme as especificações do modelo. Parte do contexto é reservada para a saída.", "제공업체의 모델 사양에 맞춰 선택하세요. 컨텍스트 일부는 출력용으로 예약됩니다."],
    ["连接选项", "Connection options", "接続オプション", "Verbindungsoptionen", "Параметры подключения", "Options de connexion", "Opciones de conexión", "Opzioni di connessione", "Opções de conexão", "연결 옵션"],
    ["上下文上限必须为 1,024 至 2,000,000 的整数", "Context limit must be an integer from 1,024 to 2,000,000", "コンテキスト上限は 1,024〜2,000,000 の整数で指定してください", "Das Kontextlimit muss eine Ganzzahl zwischen 1.024 und 2.000.000 sein", "Лимит контекста должен быть целым числом от 1 024 до 2 000 000", "La limite de contexte doit être un entier compris entre 1 024 et 2 000 000", "El límite de contexto debe ser un entero de 1 024 a 2 000 000", "Il limite di contesto deve essere un intero da 1.024 a 2.000.000", "O limite de contexto deve ser um número inteiro de 1.024 a 2.000.000", "컨텍스트 한도는 1,024~2,000,000 사이의 정수여야 합니다"],
    ["连接成功", "Connection successful", "接続に成功しました", "Verbindung erfolgreich", "Подключение успешно", "Connexion réussie", "Conexión correcta", "Connessione riuscita", "Conexão bem-sucedida", "연결 성공"],
    ["连接外部工具和数据源；可以手动填写配置，也可以从已导入插件中读取。", "Connect external tools and data sources. Enter a configuration or load one from an imported plugin.", "外部ツールやデータソースに接続します。設定を入力するか、読み込んだプラグインから設定を取得できます。", "Externe Werkzeuge und Datenquellen verbinden. Konfiguration eingeben oder aus einem importierten Plugin laden.", "Подключайте внешние инструменты и источники данных. Введите настройки или загрузите их из импортированного плагина.", "Connectez des outils et des sources de données externes. Saisissez une configuration ou chargez-la depuis une extension importée.", "Conecta herramientas y fuentes de datos externas. Introduce la configuración o cárgala desde un complemento importado.", "Connetti strumenti e fonti di dati esterni. Inserisci la configurazione o caricala da un plugin importato.", "Conecte ferramentas e fontes de dados externas. Digite uma configuração ou carregue-a de um plug-in importado.", "외부 도구 및 데이터 소스를 연결합니다. 설정을 직접 입력하거나 가져온 플러그인에서 불러올 수 있습니다."],
    ["连接 Telegram、Discord、Slack 等服务，在外部渠道收发消息。", "Connect Telegram, Discord, Slack, and other services to send and receive messages.", "Telegram、Discord、Slack などに接続してメッセージを送受信します。", "Über Telegram, Discord, Slack und andere verbundene Dienste Nachrichten senden und empfangen.", "Подключайте Telegram, Discord, Slack и другие службы для обмена сообщениями.", "Connectez Telegram, Discord, Slack et d’autres services pour envoyer et recevoir des messages.", "Conecta Telegram, Discord, Slack y otros servicios para enviar y recibir mensajes.", "Collega Telegram, Discord, Slack e altri servizi per inviare e ricevere messaggi.", "Conecte o Telegram, Discord, Slack e outros serviços para enviar e receber mensagens.", "Telegram, Discord, Slack 등의 서비스에 연결해 메시지를 보내고 받습니다."],
    ["管理角色设定和会话记忆。", "Manage the assistant’s profile and conversation memory.", "アシスタントのプロフィールと会話メモリを管理します。", "Profil und Gesprächsspeicher des Assistenten verwalten.", "Управляйте профилем помощника и памятью бесед.", "Gérez le profil de l’assistant et la mémoire des conversations.", "Gestiona el perfil del asistente y la memoria de las conversaciones.", "Gestisci il profilo dell’assistente e la memoria delle conversazioni.", "Gerencie o perfil do assistente e a memória das conversas.", "어시스턴트 프로필과 대화 메모리를 관리합니다."],
    ["管理 Skills、MCP、Plugins、规则和消息渠道。", "Manage Skills, MCP, Plugins, rules, and messaging channels.", "Skills、MCP、Plugins、ルール、メッセージチャンネルを管理します。", "Skills, MCP, Plugins, Regeln und Nachrichtenkanäle verwalten.", "Управляйте Skills, MCP, Plugins, правилами и каналами обмена сообщениями.", "Gérez les Skills, MCP, Plugins, règles et canaux de messagerie.", "Gestiona Skills, MCP, Plugins, reglas y canales de mensajería.", "Gestisci Skills, MCP, Plugins, regole e canali di messaggistica.", "Gerencie Skills, MCP, Plugins, regras e canais de mensagens.", "Skills, MCP, Plugins, 규칙 및 메시지 채널을 관리합니다."],
    ["导入、创建和管理已安装的 Skills。", "Import, create, and manage installed Skills.", "Skills を読み込み、作成し、管理します。", "Installierte Skills importieren, erstellen und verwalten.", "Импортируйте, создавайте и управляйте установленными Skills.", "Importez, créez et gérez les Skills installés.", "Importa, crea y gestiona los Skills instalados.", "Importa, crea e gestisci gli Skills installati.", "Importe, crie e gerencie os Skills instalados.", "Skills를 가져오고 만들고 관리합니다."],
    ["管理已安装的插件与内置能力。", "Manage installed plugins and built-in capabilities.", "インストール済みのプラグインと組み込み機能を管理します。", "Installierte Plugins und integrierte Funktionen verwalten.", "Управляйте установленными плагинами и встроенными функциями.", "Gérez les extensions installées et les fonctionnalités intégrées.", "Gestiona los complementos instalados y las funciones integradas.", "Gestisci i plugin installati e le funzionalità integrate.", "Gerencie os plug-ins instalados e os recursos integrados.", "설치된 플러그인과 기본 제공 기능을 관리합니다."],
    ["管理随对话生效的长期偏好。", "Manage persistent preferences that apply in conversations.", "会話に適用される設定を管理します。", "Dauerhafte Einstellungen für Unterhaltungen verwalten.", "Управляйте постоянными настройками, которые действуют в беседах.", "Gérez les préférences persistantes appliquées aux conversations.", "Gestiona las preferencias persistentes que se aplican a las conversaciones.", "Gestisci le preferenze permanenti che si applicano alle conversazioni.", "Gerencie as preferências permanentes aplicadas às conversas.", "대화에 적용할 지속적인 환경설정을 관리합니다."],
    ["返回扩展", "Back to extensions", "拡張機能に戻る", "Zurück zu Erweiterungen", "К расширениям", "Retour aux extensions", "Volver a extensiones", "Torna alle estensioni", "Voltar para extensões", "확장 설정으로 돌아가기"],
    ["扩展入口", "Extension settings", "拡張機能の設定", "Erweiterungseinstellungen", "Настройки расширений", "Paramètres des extensions", "Ajustes de extensiones", "Impostazioni delle estensioni", "Configurações de extensões", "확장 설정"],
    ["模型组名称", "Model group name", "モデルグループ名", "Name der Modellgruppe", "Название группы моделей", "Nom du groupe de modèles", "Nombre del grupo de modelos", "Nome del gruppo di modelli", "Nome do grupo de modelos", "모델 그룹 이름"],
    ["获取", "Fetch", "取得", "Abrufen", "Получить", "Récupérer", "Obtener", "Recupera", "Buscar", "가져오기"],
    ["检测连通", "Test connection", "接続をテスト", "Verbindung testen", "Проверить подключение", "Tester la connexion", "Probar la conexión", "Verifica connessione", "Testar conexão", "연결 테스트"],
    ["服务没有返回 OpenAI 兼容的模型列表", "The service did not return an OpenAI-compatible model list", "サービスが OpenAI 互換のモデル一覧を返しませんでした", "Der Dienst hat keine OpenAI-kompatible Modellliste zurückgegeben", "Сервис не вернул список моделей, совместимый с OpenAI", "Le service n’a pas renvoyé de liste de modèles compatible avec OpenAI", "El servicio no devolvió una lista de modelos compatible con OpenAI", "Il servizio non ha restituito un elenco di modelli compatibile con OpenAI", "O serviço não retornou uma lista de modelos compatível com a OpenAI", "서비스에서 OpenAI 호환 모델 목록을 반환하지 않았습니다"],
    ["服务没有返回 Gemini 模型列表", "The service did not return a Gemini model list", "サービスが Gemini のモデル一覧を返しませんでした", "Der Dienst hat keine Gemini-Modellliste zurückgegeben", "Сервис не вернул список моделей Gemini", "Le service n’a pas renvoyé de liste de modèles Gemini", "El servicio no devolvió una lista de modelos de Gemini", "Il servizio non ha restituito un elenco di modelli Gemini", "O serviço não retornou uma lista de modelos do Gemini", "서비스에서 Gemini 모델 목록을 반환하지 않았습니다"],
    ["最大输入 Token", "Max input tokens", "最大入力トークン数", "Maximale Eingabetokens", "Максимум входных токенов", "Nombre maximal de jetons en entrée", "Máximo de tokens de entrada", "Massimo di token in ingresso", "Máximo de tokens de entrada", "최대 입력 토큰"],
    ["最大输入 Token 必须为正整数", "Max input tokens must be a positive integer", "最大入力トークン数は正の整数で指定してください", "Die maximale Zahl der Eingabetokens muss eine positive Ganzzahl sein", "Число входных токенов должно быть положительным целым числом", "Le nombre maximal de jetons en entrée doit être un entier positif", "El máximo de tokens de entrada debe ser un entero positivo", "Il numero massimo di token in ingresso deve essere un intero positivo", "O máximo de tokens de entrada deve ser um número inteiro positivo", "최대 입력 토큰은 양의 정수여야 합니다"],
    ["最大输入 Token 不能超过上下文上限", "Max input tokens cannot exceed the context limit", "最大入力トークン数はコンテキスト上限を超えられません", "Die Zahl der Eingabetokens darf das Kontextlimit nicht überschreiten", "Число входных токенов не может превышать лимит контекста", "Le nombre maximal de jetons en entrée ne peut pas dépasser la limite de contexte", "El máximo de tokens de entrada no puede superar el límite de contexto", "Il numero massimo di token in ingresso non può superare il limite di contesto", "O máximo de tokens de entrada não pode exceder o limite de contexto", "최대 입력 토큰은 컨텍스트 한도를 초과할 수 없습니다"],
    [
      "/plan、/review 为只读；/test 运行检查；/skill/名称 指定 Skill。↑↓ 选择，Enter/Tab 插入，Esc 关闭。",
      "/plan and /review are read-only; /test runs checks; /skill/name selects a skill. ↑↓ select, Enter/Tab insert, Esc close.",
      "/plan・/review は読み取り専用、/test はチェックを実行、/skill/名前 はスキルを指定します。↑↓ 選択、Enter/Tab 挿入、Esc 閉じる。",
      "/plan und /review sind schreibgeschützt; /test führt Prüfungen aus; /skill/Name wählt einen Skill. ↑↓ auswählen, Enter/Tab einfügen, Esc schließen.",
      "/plan и /review — только чтение; /test запускает проверки; /skill/имя выбирает навык. ↑↓ выбор, Enter/Tab вставка, Esc закрыть.",
      "/plan et /review sont en lecture seule ; /test lance les vérifications ; /skill/nom choisit une compétence. ↑↓ sélectionner, Enter/Tab insérer, Esc fermer.",
      "/plan y /review son de solo lectura; /test ejecuta comprobaciones; /skill/nombre elige una habilidad. ↑↓ seleccionar, Enter/Tab insertar, Esc cerrar.",
      "/plan e /review sono in sola lettura; /test esegue i controlli; /skill/nome sceglie una competenza. ↑↓ seleziona, Enter/Tab inserisci, Esc chiudi.",
      "/plan e /review são somente leitura; /test executa verificações; /skill/nome escolhe uma habilidade. ↑↓ selecionar, Enter/Tab inserir, Esc fechar.",
      "/plan 및 /review는 읽기 전용, /test는 검사 실행, /skill/이름은 스킬 선택입니다. ↑↓ 선택, Enter/Tab 삽입, Esc 닫기."
    ],
    [
      "10–500 个工具结果；压缩和状态更新不计入。",
      "10-500 tool results; compression and status updates are not included.",
      "10-500ツールの結果;圧縮とステータスの更新は含まれていません。",
      "10-500 Werkzeugergebnisse; Komprimierung und Statusaktualisierungen sind nicht enthalten.",
      "10-500 результатов работы инструмента; сжатие и обновление статуса не включены.",
      "résultats de l'outil 10-500; les mises à jour de compression et d'état ne sont pas incluses.",
      "10-500 resultados de la herramienta; las actualizaciones de compresión y estado no están incluidas.",
      "10-500 risultati degli strumenti; gli aggiornamenti di compressione e stato non sono inclusi.",
      "10-500 resultados da ferramenta; a compressão e as actualizações de Estado não estão incluídas.",
      "10-500 도구 결과;압축 및 상태 업데이트는 포함되어 있지 않습니다."
    ],
    [
      "50 / {0} 页",
      "50 / {0} page",
      "50/{0}ページ",
      "50/{0} seiten",
      "50/{0} страниц",
      "50/{0} pages",
      "50/{0} páginas",
      "50/{0} pagine",
      "50/{0} páginas",
      "50/{0} 페이지"
    ],
    [
      "AI 正在执行，编辑草稿已保留，结束后可保存",
      "AI is being executed, the edited draft has been retained, and it can be saved after the end",
      "AIは実行中で、編集された下書きは保持されており、終了後に保存できます",
      "KI wird ausgeführt, der bearbeitete Entwurf wurde beibehalten und kann nach dem Ende gespeichert werden",
      "Искусственный интеллект выполняется, отредактированный черновик сохранен, и его можно сохранить после завершения",
      "L'IA est en cours d'exécution, le brouillon modifié a été conservé et il peut être enregistré après la fin",
      "AI se está ejecutando, el borrador editado se ha conservado y se puede guardar después del final",
      "AI è in esecuzione, la bozza modificata è stata mantenuta e può essere salvata dopo la fine",
      "AI está sendo executado, o rascunho editado foi mantido e pode ser salvo após o final",
      "인공지능이 실행되고,편집된 초안이 유지되고,종료 후 저장할 수 있습니다."
    ],
    [
      "AI 需要长期遵守的偏好",
      "AI's preferences that need to be observed for a long time",
      "長い間観察する必要があるAIの好み",
      "Vorlieben der KI, die lange beachtet werden müssen",
      "Предпочтения ИИ, которые необходимо соблюдать в течение длительного времени",
      "Les préférences de l'IA qui doivent être observées pendant longtemps",
      "Preferencias de la IA que deben observarse durante mucho tiempo",
      "Le preferenze di AI che devono essere osservate a lungo",
      "Preferências da IA que precisam ser observadas por muito tempo",
      "오랜 시간 동안 관찰 할 필요가 인공 지능의 환경 설정"
    ],
    [
      "API Key 无法解密（可能更换了 Windows 用户或电脑），请在设置中重新填写",
      "The API key cannot be decrypted (Windows users or computers may have been replaced), please fill in again in the settings",
      "APIキーを復号化することはできません（Windowsユーザーまたはコンピュータが置き換えられている可能性があります）、設定で再度入力してください",
      "Der API-Schlüssel kann nicht entschlüsselt werden (Windows-Benutzer oder Computer wurden möglicherweise ersetzt), bitte geben Sie ihn in den Einstellungen erneut ein",
      "Ключ API не может быть расшифрован (возможно, были заменены пользователи Windows или компьютеры), пожалуйста, заполните его еще раз в настройках",
      "La clé API ne peut pas être déchiffrée (les utilisateurs Windows ou les ordinateurs peuvent avoir été remplacés), veuillez remplir à nouveau les paramètres",
      "La clave API no se puede descifrar( los usuarios de Windows o las computadoras pueden haber sido reemplazados), complete nuevamente la configuración",
      "La chiave API non può essere decifrata (utenti Windows o computer potrebbero essere stati sostituiti), si prega di compilare nuovamente nelle impostazioni",
      "A chave API não pode ser desencriptada (os utilizadores ou computadores Windows podem ter sido substituídos), preencha novamente as definições",
      "(윈도우 사용자 또는 컴퓨터가 교체되었을 수 있습니다)암호를 해독 할 수 없습니다,설정에서 다시 기입하십시오"
    ],
    [
      "Aelunae 仍在后台",
      "Aelunae is still in the background",
      "Aelunaeはまだバックグラウンドにあります",
      "Aelunae ist immer noch im Hintergrund",
      "Aelunae все еще находится на заднем плане",
      "Aelunae est toujours en arrière-plan",
      "Aelunae sigue en segundo plano",
      "Aelunae è ancora sullo sfondo",
      "Aelunae ainda está em segundo plano",
      "Aelunae는 여전히 배경에 있습니다."
    ],
    [
      "Aelunae 正在控制",
      "Aelunae is in control",
      "Aelunaeは制御しています",
      "Aelunae hat die Kontrolle",
      "Aelunae все контролирует",
      "Aelunae est aux commandes",
      "Aelunae tiene el control",
      "Aelunae ha il controllo",
      "Aelunae está no controlo",
      "Aelunae가 통제하고 있어요"
    ],
    [
      "Agent 正在执行其他任务，稍后自动重试",
      "The agent is performing other tasks and will automatically retry later",
      "エージェントは他のタスクを実行しており、後で自動的に再試行します",
      "Der Agent führt andere Aufgaben aus und versucht es später automatisch erneut",
      "Агент выполняет другие задачи и автоматически повторит попытку позже",
      "L'agent effectue d'autres tâches et réessayera automatiquement plus tard",
      "El agente está realizando otras tareas y volverá a intentarlo automáticamente más tarde",
      "L'agente sta eseguendo altre attività e riproverà automaticamente in seguito",
      "O agente está executando outras tarefas e tentará novamente automaticamente mais tarde",
      "에이전트가 다른 작업을 수행하고 있으며 나중에 자동으로 다시 시도합니다"
    ],
    [
      "MCP 配置已存在，无需重复添加",
      "The MCP configuration already exists, no need to add it repeatedly",
      "MCP設定は既に存在しており、繰り返し追加する必要はありません",
      "Die MCP-Konfiguration ist bereits vorhanden, sie muss nicht wiederholt hinzugefügt werden",
      "Конфигурация MCP уже существует, нет необходимости добавлять ее повторно",
      "La configuration MCP existe déjà, pas besoin de l'ajouter à plusieurs reprises",
      "La configuración de MCP ya existe, no es necesario agregarla repetidamente",
      "La configurazione MCP esiste già, non è necessario aggiungerla ripetutamente",
      "A configuração MCP já existe, não há necessidade de adicioná-la repetidamente",
      "반복해서 추가 할 필요가 없습니다"
    ],
    [
      "Token / 桥接令牌（系统加密保存）",
      "Token / Bridge token (system encryption and preservation)",
      "トークン/ブリッジトークン（システムの暗号化と保存）",
      "Token / Bridge-Token (Systemverschlüsselung und -aufbewahrung)",
      "Токен / мостовой токен (системное шифрование и сохранение)",
      "Jeton / jeton de pont (cryptage et préservation du système)",
      "Token / token puente (cifrado y preservación del sistema)",
      "Token / Bridge token (crittografia e conservazione del sistema)",
      "Token / Bridge token (encriptação e preservação do sistema)",
      "토큰/브리지 토큰(시스템 암호화 및 보존)"
    ],
    [
      "URL 需为 HTTP(S)",
      "The URL must be HTTP(S)",
      "URLはHTTP(S)でなければなりません",
      "Die URL muss HTTP(S) sein",
      "URL-адрес должен быть HTTP(ами)",
      "L'URL doit être HTTP (S)",
      "La URL debe ser HTTP(S)",
      "L'URL deve essere HTTP(S)",
      "O URL deve ser HTTP(S)",
      "이 작업을 수행하려면 다음을 수행하십시오."
    ],
    [
      "[内容已截取前 100,000 字符]",
      "[The first 100,000 characters of the content have been intercepted]",
      "[コンテンツの最初の100,000文字が傍受されました]",
      "[Die ersten 100.000 Zeichen des Inhalts wurden abgefangen]",
      "[Первые 100 000 символов содержимого были перехвачены]",
      "[Les 100 000 premiers caractères du contenu ont été interceptés]",
      "[Los primeros 100.000 caracteres del contenido han sido interceptados]",
      "[I primi 100.000 caratteri del contenuto sono stati intercettati]",
      "[Os primeiros 100.000 caracteres do conteúdo foram interceptados]",
      "[콘텐츠의 처음 10 만 문자가 차단되었습니다]"
    ],
    [
      "cwd 必须是非空字符串",
      "cwd must be a non-empty string",
      "cwdは空でない文字列でなければなりません",
      "cwd muss eine nicht leere Zeichenfolge sein",
      "cwd должен быть непустой строкой",
      "cwd doit être une chaîne non vide",
      "cwd debe ser una cadena no vacía",
      "cwd deve essere una stringa non vuota",
      "cwd deve ser uma string não vazia",
      "비어 있지 않은 문자열이어야 합니다"
    ],
    [
      "env 必须是环境变量字符串对象",
      "env must be an environment variable string object",
      "envは環境変数stringオブジェクトである必要があります",
      "env muss ein umgebungsvariables Zeichenfolgenobjekt sein",
      "env должен быть строковым объектом переменной окружения",
      "env doit être un objet chaîne de variables d'environnement",
      "env debe ser un objeto string de variable de entorno",
      "env deve essere una variabile di ambiente oggetto string",
      "env deve ser um objeto string variável de ambiente",
      "환경 변수 문자열 개체 여야합니다"
    ],
    [
      "{0} 个已配置",
      "{0} Configured",
      "{0}",
      "{0} konfiguriert",
      "{0} настроен",
      "{0} configuré",
      "{0} configurado",
      "{0} configurato",
      "{0} configurado",
      "{0} 구성"
    ],
    [
      "{0} 个进行中 · {1} 个已归档",
      "{0} In progress · {1} archived",
      "{0}進行中·{1}アーカイブ",
      "{0} in Bearbeitung · {1} archiviert",
      "{0} в процессе разработки · {1} в архиве",
      "{0} en cours · {1} archivé",
      "{0} en progreso · {1} archivado",
      "{0} in corso · {1} archiviato",
      "{0} em curso · {1} arquivado",
      "{0} 진행 중*{1} 보관됨"
    ],
    [
      "{0} 条",
      "{0} article",
      "{0}個",
      "{0} stück",
      "{0} штук",
      "{0} pièces",
      "{0} piezas",
      "{0} pezzi",
      "{0} peças",
      "{0} 조각"
    ],
    [
      "{0} 条已启用",
      "{0} Bar enabled",
      "{0}",
      "{0} aktiviert",
      "{0} включен",
      "{0} activé",
      "{0} habilitado",
      "{0} abilitato",
      "{0} ativado",
      "{0} 활성화"
    ],
    [
      "{0} 页",
      "{0} page",
      "{0}ページ",
      "{0} seiten",
      "{0} страниц",
      "{0} pages",
      "{0} páginas",
      "{0} pagine",
      "{0} páginas",
      "{0} 페이지"
    ],
    [
      "{0}保存",
      "{0} Save",
      "{0}",
      "{0} speichern",
      "{0} сохранить",
      "{0} économiser",
      "{0} guardar",
      "{0} salva",
      "{0} salvar",
      "{0} 저장"
    ],
    [
      "{0}创建",
      "{0}Create",
      "{0}作成",
      "{0} erstellen",
      "{0} создать",
      "{0} créer",
      "{0} crear",
      "{0} creare",
      "{0} criar",
      "{0} 만들기"
    ],
    [
      "{0}子代理",
      "{0}Sub-agent",
      "{0}",
      "{0} unteragent",
      "{0} субагент",
      "{0} sous-agent",
      "{0} subagente",
      "{0} sub-agente",
      "{0} subagente",
      "{0} 서브 에이전트"
    ],
    [
      "{0}思考内容{1}",
      "{0}Thinking content{1}",
      "{0}思考内容{1}",
      "{0} Denkinhalt denken {1}",
      "{0} Содержание мышления {1}",
      "{0} Contenu de réflexion {1}",
      "{0} Contenido pensante {1}",
      "{0} Pensiero contenuto {1}",
      "{0} conteúdo do pensamento {1}",
      "{0} 사고 내용 {1}"
    ],
    [
      "{0}添加模型",
      "{0} Add model",
      "{0}モデルの追加",
      "{0} Modell hinzufügen",
      "{0} Добавить модель",
      "{0} Ajouter un modèle",
      "{0} Añadir modelo",
      "{0} Aggiungi modello",
      "{0} Adicionar Modelo",
      "{0} 모델 추가"
    ],
    [
      "{0}（另有 {1} 条待发）",
      "{0}(another {1} is pending)",
      "{0}(別の{1}は保留中です)",
      "{0} (eine weitere {1} steht noch aus)",
      "{0} (еще один {1} находится на рассмотрении)",
      "{0} (un autre {1} est en attente)",
      "{0} (otro {1} está pendiente)",
      "{0} (un altro {1} è in sospeso)",
      "{0} (outros {1} estão pendentes)",
      "{0}(다른 {1} 가 보류 중입니다)"
    ],
    [
      "{11}检测模型",
      "{11} Detection model",
      "{11}検出モデル",
      "{11} inspektionsmodell",
      "{11} контрольная модель",
      "{11} modèle d'inspection",
      "modelo de inspección {11}",
      "{11} modello di ispezione",
      "{11} modelo de inspecção",
      "{11} 검사 모델"
    ],
    [
      "{1} {2} 模型",
      "{1} {2} model",
      "{1}{2}モデル",
      "{1} {2} modell",
      "модель {1} {2}",
      "{1} {2} modèle",
      "modelo {1} {2}",
      "{1} {2} modello",
      "{1} {2} modelo",
      "{1} {2} 모델"
    ],
    [
      "{1} 行",
      "{1} line",
      "{1}行",
      "{1} zeilen",
      "{1} строк",
      "{1} lignes",
      "{1} líneas",
      "{1} linee",
      "{1} linhas",
      "{1} 라인"
    ],
    [
      "{1}打开文件",
      "{1}Open file",
      "{1}ファイルを開く",
      "{1} Datei öffnen",
      "{1} Открыть файл",
      "{1} Ouvrir le fichier",
      "{1} Abrir archivo",
      "{1} Apri file",
      "{1} Abrir ficheiro",
      "{1} 파일 열기"
    ],
    [
      "{1}预览",
      "{1} Preview",
      "{1}プレビュー",
      "{1} vorschau",
      "предварительный просмотр {1}",
      "{1} aperçu",
      "{1} vista previa",
      "{1} anteprima",
      "{1} pré-visualização",
      "{1} 미리보기"
    ],
    [
      "{24}保存模型",
      "{24} Save model",
      "{24}モデルの保存",
      "{24} Modell speichern",
      "{24} Сохранить модель",
      "{24} Enregistrer le modèle",
      "{24} Guardar modelo",
      "{24} Salva modello",
      "{24} Salvar modelo",
      "{24} 저장 모델"
    ],
    [
      "{2} · {3} 个控件 · {4}",
      "{2} * {3} controls * {4}",
      "{2}*{3}コントロール*{4}",
      "{2} ·{3} Bedienelemente · {4}",
      "{2} ·{3} элементы управления · {4}",
      "{2} * {3} contrôles · {4}",
      "{2} * {3} controles * {4}",
      "{2} * {3} controlli * {4}",
      "{2} · {3} controlos * {4}",
      "{2}·{3} 컨트롤*{4}"
    ],
    [
      "{3} 个步骤",
      "{3} steps",
      "{3}ステップ",
      "{3} stufen",
      "{3} шагов",
      "{3} étapes",
      "{3} pasos",
      "{3} passi",
      "{3} passos",
      "{3} 단계"
    ],
    [
      "{3}使用头像",
      "{3} Use avatar",
      "{3}アバターを使う",
      "{3} Avatar verwenden",
      "{3} Использовать аватар",
      "{3} Utiliser un avatar",
      "{3} Usar avatar",
      "{3} Usa avatar",
      "{3} utilizar avatar",
      "{3} 아바타 사용"
    ],
    [
      "{5}保存",
      "{5} Save",
      "{5}保存",
      "{5} speichern",
      "{5} сохранить",
      "{5} économiser",
      "{5} guardar",
      "{5} salva",
      "{5} salvar",
      "{5} 저장"
    ],
    [
      "{8} 的更多操作",
      "{8} More operations",
      "{8}より多くの操作",
      "Weitere Operationen von {8}",
      "Больше операций на {8}",
      "Plus d'opérations de {8}",
      "Más operaciones del {8}",
      "Altre operazioni di {8}",
      "Mais operações de {8}",
      "{8} 의 더 많은 작업"
    ],
    [
      "{8}保存并使用",
      "{8}Save and use",
      "{8}保存して使用する",
      "{8} Speichern und verwenden",
      "{8} Сохраняйте и используйте",
      "{8} Enregistrer et utiliser",
      "{8} Guardar y usar",
      "{8} Salvare e utilizzare",
      "{8} guardar e utilizar",
      "{8} 저장 및 사용"
    ],
    [
      "{9} 的更多操作",
      "{9} More operations",
      "{9}より多くの操作",
      "Weitere Operationen von {9}",
      "Больше операций на {9}",
      "Plus d'opérations de {9}",
      "Más operaciones del {9}",
      "Altre operazioni di {9}",
      "Mais operações de {9}",
      "{9} 의 더 많은 작업"
    ],
    [
      "· {0} 轮 · {1}",
      "·{0} wheel * {1}",
      "*{0}ホイール*{1}",
      "* {0} rad · {1}",
      "· колесо {0} · {1}",
      "* {0} roue · {1}",
      "· {0} rueda * {1}",
      "* {0} ruota * {1}",
      "· {0} rodas * {1}",
      "·{0} 바퀴*{1}"
    ],
    [
      "· 下次",
      "· Next time",
      "*次回",
      "* Nächstes Mal",
      "· следующий раз",
      "· La prochaine fois",
      "* La próxima vez",
      "* La prossima volta",
      "* Da próxima vez",
      "*다음 시간"
    ],
    [
      "· 历史",
      "· History",
      "*歴史",
      "· Geschichte",
      "· история",
      "* Historique",
      "* Historia",
      "· Storia",
      "* História",
      "*역사"
    ],
    [
      "· 思考",
      "· Thinking",
      "*思考",
      "· Denken",
      "· мыслить",
      "* Penser",
      "* Pensamiento",
      "· Pensiero",
      "* Pensamento",
      "*생각"
    ],
    [
      "· 需桥接",
      "· Need to be bridged",
      "*ブリッジする必要があります",
      "* Muss überbrückt werden",
      "· Необходимо навести мосты",
      "· Besoin d'être comblé",
      "* Necesidad de ser puenteado",
      "* Necessità di essere colmato",
      "* Tem de ser transposto",
      "*브리지 필요"
    ],
    [
      "。点击刷新重试。",
      "。Click refresh to try again.",
      "。再試行するには、[更新]をクリックします。",
      "。Klicken Sie auf Aktualisieren, um es erneut zu versuchen.",
      "。Нажмите кнопку обновить, чтобы повторить попытку.",
      "。Cliquez sur actualiser pour réessayer.",
      "。Haga clic en actualizar para intentarlo de nuevo.",
      "。Fare clic su Aggiorna per riprovare.",
      "。Clique em Atualizar para tentar novamente.",
      "。새로 고침을 클릭하여 다시 시도하십시오."
    ],
    [
      "一",
      "one",
      "ワン",
      "ein",
      "и",
      "une",
      "uno",
      "una",
      "um",
      "하나"
    ],
    [
      "三",
      "three",
      "三",
      "drei",
      "три",
      "trois",
      "tres",
      "tre",
      "três",
      "세"
    ],
    [
      "上一张",
      "Previous one",
      "前のもの",
      "Vorherige",
      "Предыдущий",
      "Précédent",
      "Anterior",
      "Precedente",
      "Anterior",
      "이전 하나"
    ],
    [
      "上下文用量",
      "Context usage",
      "コンテキストの使用法",
      "Kontextnutzung",
      "Использование контекста",
      "Utilisation du contexte",
      "Uso del contexto",
      "Utilizzo del contesto",
      "Utilização do contexto",
      "컨텍스트 사용"
    ],
    [
      "上下文用量：",
      "Context usage：",
      "コンテキストの使用法：",
      "Kontextnutzung：",
      "Использование контекста：",
      "Utilisation du contexte：",
      "Uso del contexto：",
      "Utilizzo del contesto：",
      "Utilização do contexto：",
      "컨텍스트 사용："
    ],
    [
      "上下文窗口",
      "Context window",
      "コンテキストウィンドウ",
      "Kontextfenster",
      "Контекстное окно",
      "Fenêtre de contexte",
      "Ventana de contexto",
      "Finestra di contesto",
      "Janela de contexto",
      "컨텍스트 창"
    ],
    [
      "上下文约 {0} / {1} tokens（压缩阈值）",
      "Context approximately {0} / {1} tokens (compression threshold)",
      "コンテキスト約{0}/{1}トークン(圧縮しきい値)",
      "Der Kontext ist ungefähr {0}/{1} Token (Komprimierungsschwelle)",
      "Контекст составляет около {0}/{1} токенов (порог сжатия).",
      "Le contexte est d'environ {0}/{1} jetons (seuil de compression)",
      "El contexto es de aproximadamente {0}/{1} tokens (umbral de compresión)",
      "Il contesto è di circa {0}/{1} token (soglia di compressione)",
      "O contexto é de cerca de {0}/{1} tokens (limite de compressão)",
      "컨텍스트는 약 {0}/{1} 토큰(압축 임계 값)입니다."
    ],
    [
      "上下文达到模型窗口的 60% 后才可压缩",
      "The context can only be compressed after it reaches 60% of the model window",
      "コンテキストは、モデルウィンドウの60%に達した後にのみ圧縮できます",
      "Der Kontext kann erst komprimiert werden, wenn er 60% des Modellfensters erreicht hat",
      "Контекст может быть сжат только после того, как он достигнет 60% объема окна модели",
      "Le contexte ne peut être compressé qu'après avoir atteint 60% de la fenêtre du modèle",
      "El contexto solo se puede comprimir después de que alcance el 60% de la ventana del modelo",
      "Il contesto può essere compresso solo dopo aver raggiunto il 60% della finestra del modello",
      "O contexto só pode ser comprimido depois de atingir 60% da janela do modelo",
      "컨텍스트는 모델 창의 60%에 도달 한 후에 만 압축 할 수 있습니다"
    ],
    [
      "上次执行已中断",
      "The last execution was interrupted",
      "最後の実行が中断されました",
      "Die letzte Hinrichtung wurde unterbrochen",
      "Последняя казнь была прервана",
      "La dernière exécution a été interrompue",
      "La última ejecución fue interrumpida",
      "L'ultima esecuzione è stata interrotta",
      "A última execução foi interrompida",
      "마지막 실행이 중단되었습니다"
    ],
    [
      "下一张",
      "Next one",
      "次の1つ",
      "Nächster",
      "Следующий",
      "Suivant",
      "Siguiente",
      "Il prossimo",
      "Próximo",
      "다음 중 하나"
    ],
    [
      "不受信任的窗口",
      "Untrusted window",
      "信頼されていないウィンドウ",
      "Nicht vertrauenswürdiges Fenster",
      "Ненадежное окно",
      "Fenêtre non fiable",
      "Ventana no confiable",
      "Finestra non attendibile",
      "Janela não fidedigna",
      "신뢰할 수 없는 창"
    ],
    [
      "不支持的壁纸类型",
      "Unsupported wallpaper types",
      "サポートされていない壁紙の種類",
      "Nicht unterstützte Tapetentypen",
      "Неподдерживаемые типы обоев",
      "Types de papier peint non pris en charge",
      "Tipos de fondos de pantalla no compatibles",
      "Tipi di carta da parati non supportati",
      "Tipos de papel de parede não suportados",
      "지원되지 않는 배경 화면 유형"
    ],
    [
      "不支持的链接类型",
      "Unsupported link types",
      "サポートされていないリンクタイプ",
      "Nicht unterstützte Link-Typen",
      "Неподдерживаемые типы ссылок",
      "Types de liens non pris en charge",
      "Tipos de enlaces no admitidos",
      "Tipi di collegamento non supportati",
      "Tipos de ligação não suportados",
      "지원되지 않는 링크 유형"
    ],
    [
      "不选择会话，不保存聊天记录",
      "Do not select a session, do not save chat history",
      "セッションを選択せず、チャット履歴を保存しない",
      "Wählen Sie keine Sitzung aus, speichern Sie den Chatverlauf nicht",
      "Не выбирайте сеанс, не сохраняйте историю чата",
      "Ne sélectionnez pas de session, n'enregistrez pas l'historique des discussions",
      "No seleccione una sesión, no guarde el historial de chat",
      "Non selezionare una sessione, non salvare la cronologia chat",
      "Não selecione uma sessão, não salve o histórico de bate-papo",
      "세션 선택 안 함,채팅 기록 저장 안 함"
    ],
    [
      "丢弃修改",
      "Discard modification",
      "変更を破棄する",
      "Änderung verwerfen",
      "Отменить модификацию",
      "Rejeter la modification",
      "Modificación de descarte",
      "Scartare la modifica",
      "Alteração das devoluções",
      "수정 취소"
    ],
    [
      "个人微信需要你自行提供合法可用的桥接服务；这里不提供扫码登录或非官方协议。",
      "Personal WeChat requires you to provide your own legally available bridging services; scan code login or unofficial agreements are not provided here.",
      "個人WeChatは、独自の法的に利用可能なブリッジサービスを提供するためにあなたを必要とします;スキャンコードのログインや非公式の契約は、ここでは提",
      "Persönliches WeChat erfordert, dass Sie Ihre eigenen legal verfügbaren Überbrückungsdienste bereitstellen; Scan-Code-Login oder inoffizielle Vereinbarungen werden hier nicht bereitgestellt.",
      "Персональный WeChat требует, чтобы вы предоставляли свои собственные легально доступные услуги по подключению; здесь не предусмотрены скан-код для входа в систему или неофициальные соглашения.",
      "WeChat personnel vous oblige à fournir vos propres services de pontage légalement disponibles; la connexion par code de numérisation ou les accords non officiels ne sont pas fournis ici.",
      "WeChat personal requiere que usted proporcione sus propios servicios de puente legalmente disponibles; aquí no se proporcionan el inicio de sesión con código de escaneo ni acuerdos no oficiales.",
      "WeChat personale richiede di fornire i propri servizi di bridging legalmente disponibili; accesso al codice di scansione o accordi non ufficiali non sono forniti qui.",
      "O WeChat pessoal exige que você forneça seus próprios serviços de Ponte legalmente disponíveis; login de código de digitalização ou acordos não oficiais não são fornecidos aqui.",
      "개인 위챗은 자신의 합법적으로 사용할 수있는 브리징 서비스를 제공 할 필요가;스캔 코드 로그인 또는 비공식 계약은 여기에 제공되지 않습니다.."
    ],
    [
      "个模型",
      "A model",
      "Aモデル",
      "Modell",
      "Модель",
      "Un modèle",
      "Un modelo",
      "Modello",
      "Um modelo",
      "모델"
    ],
    [
      "个记忆文件",
      "A memory file",
      "メモリファイル",
      "Eine Speicherdatei",
      "Файл памяти",
      "Un fichier mémoire",
      "Un archivo de memoria",
      "Un file di memoria",
      "Um ficheiro de memória",
      "메모리 파일"
    ],
    [
      "中打开",
      "Open in",
      "で開く",
      "Öffnen in",
      "Открыть в",
      "Ouvrir dans",
      "Abrir en",
      "Apri in",
      "Aberto em",
      "오픈"
    ],
    [
      "为每类任务分配默认模型",
      "Assign a default model to each type of task",
      "各タイプのタスクに既定のモデルを割り当てる",
      "Weisen Sie jedem Aufgabentyp ein Standardmodell zu",
      "Назначьте модель по умолчанию для каждого типа задач",
      "Attribuer un modèle par défaut à chaque type de tâche",
      "Asigne un modelo predeterminado a cada tipo de tarea",
      "Assegnare un modello predefinito a ciascun tipo di attività",
      "Atribuir um modelo predefinido a cada tipo de tarefa",
      "각 작업 유형에 기본 모델 할당"
    ],
    [
      "主页工具",
      "Homepage tools",
      "ホームページツール",
      "Homepage Werkzeuge",
      "Инструменты домашней страницы",
      "Outils de page d'accueil",
      "Herramientas de la página de inicio",
      "Homepage strumenti",
      "Página inicial ferramentas",
      "홈페이지 도구"
    ],
    [
      "主题颜色 {2}",
      "Theme color {2}",
      "テーマカラー{2}",
      "Themenfarbe {2}",
      "Цвет темы {2}",
      "Couleur du thème {2}",
      "Color del tema {2}",
      "Colore tema {2}",
      "Cor do tema {2}",
      "테마 색상 {2}"
    ],
    [
      "二",
      "two",
      "二",
      "zwei",
      "второй",
      "deux",
      "dos",
      "due",
      "dois",
      "두"
    ],
    [
      "五",
      "five",
      "五",
      "fünf",
      "пятью",
      "cinq",
      "cinco",
      "cinque",
      "cinco",
      "다섯"
    ],
    [
      "仍然运行",
      "Still running",
      "まだ走っている",
      "Läuft noch",
      "Все еще бегу",
      "Toujours en cours",
      "Todavía corriendo",
      "Ancora in esecuzione",
      "Ainda em execução",
      "여전히 실행 중"
    ],
    [
      "从一条消息开始，也可以添加文件或项目。",
      "Starting with a message, you can also add files or items.",
      "メッセージから始めて、ファイルやアイテムを追加することもできます。",
      "Beginnend mit einer Nachricht können Sie auch Dateien oder Elemente hinzufügen.",
      "Начиная с сообщения, вы также можете добавлять файлы или элементы.",
      "En commençant par un message, vous pouvez également ajouter des fichiers ou des éléments.",
      "Comenzando con un mensaje, también puede agregar archivos o elementos.",
      "A partire da un messaggio, puoi anche aggiungere file o elementi.",
      "Começando com uma mensagem, Você também pode adicionar arquivos ou itens.",
      "메시지로 시작,당신은 또한 파일이나 항목을 추가 할 수 있습니다."
    ],
    [
      "从已导入插件读取 MCP",
      "Read MCP from imported plug-ins",
      "インポートされたプラグインからmcpを読み取る",
      "MCP aus importierten Plug-Ins lesen",
      "Считывание MCP из импортированных плагинов",
      "Lire le MCP à partir de plug-ins importés",
      "Leer MCP desde complementos importados",
      "Leggi MCP dai plug-in importati",
      "Ler MCP a partir de plug-ins importados",
      "가져온 플러그 인에서 읽기"
    ],
    [
      "从文件夹导入",
      "Import from folder",
      "フォルダからインポート",
      "Aus Ordner importieren",
      "Импорт из папки",
      "Importer depuis un dossier",
      "Importar desde carpeta",
      "Importa dalla cartella",
      "Importar da pasta",
      "폴더에서 가져오기"
    ],
    [
      "代码审查",
      "Code review",
      "コードレビュー",
      "Code-Überprüfung",
      "Проверка кода",
      "Revue de code",
      "Revisión del código",
      "Revisione del codice",
      "Revisão do Código",
      "코드 검토"
    ],
    [
      "代码已复制",
      "The code has been copied",
      "コードがコピーされました",
      "Der Code wurde kopiert",
      "Код был скопирован",
      "Le code a été copié",
      "El código ha sido copiado",
      "Il codice è stato copiato",
      "O código foi copiado",
      "코드가 복사되었습니다"
    ],
    [
      "以下是此前对话的摘要，请据此继续：",
      "The following is a summary of the previous conversation, please continue accordingly：",
      "以下は、以前の会話の要約です,それに応じて続行してください：",
      "Es folgt eine Zusammenfassung des vorherigen Gesprächs, bitte fahren Sie entsprechend fort：",
      "Ниже приводится краткое изложение предыдущего разговора, пожалуйста, продолжайте в том же духе：",
      "Ce qui suit est un résumé de la conversation précédente, veuillez continuer en conséquence：",
      "El siguiente es un resumen de la conversación anterior, continúe en consecuencia：",
      "Di seguito è riportato un riassunto della conversazione precedente, si prega di continuare di conseguenza：",
      "O seguinte é um resumo da conversa anterior, por favor, continue em conformidade：",
      "다음은 이전 대화의 요약입니다,그에 따라 계속하십시오："
    ],
    [
      "任务",
      "task",
      "タスク",
      "Aufgabe",
      "миссия",
      "tâche",
      "tarea",
      "compito",
      "tarefa",
      "작업"
    ],
    [
      "任务内容",
      "Task content",
      "タスクの内容",
      "Aufgabeninhalt",
      "Содержание задачи",
      "Contenu de la tâche",
      "Contenido de la tarea",
      "Contenuto dell'attività",
      "Conteúdo da tarefa",
      "작업 내용"
    ],
    [
      "任务权限",
      "Task authority",
      "タスク権限",
      "Aufgabenbehörde",
      "Полномочия по выполнению задач",
      "Autorité de tâche",
      "Autoridad de tarea",
      "Task authority",
      "Autoridade de missão",
      "작업 권한"
    ],
    [
      "会删除当前对话的全部消息，模式与项目设置不变。此操作无法撤销。",
      "All messages of the current conversation will be deleted, and the mode and project settings remain the same.This operation cannot be undone.",
      "現在の会話のすべてのメッセージが削除され、モードとプロジェクトの設定は同じままです。この操作は元に戻すことはできません。",
      "Alle Nachrichten der aktuellen Konversation werden gelöscht und die Modus- und Projekteinstellungen bleiben unverändert.Dieser Vorgang kann nicht rückgängig gemacht werden.",
      "Все сообщения текущего разговора будут удалены, а настройки режима и проекта останутся прежними.Эта операция не может быть отменена.",
      "Tous les messages de la conversation en cours seront supprimés et les paramètres du mode et du projet resteront les mêmes.Cette opération ne peut pas être annulée.",
      "Todos los mensajes de la conversación actual se eliminarán y la configuración del modo y del proyecto seguirá siendo la misma.Esta operación no se puede deshacer.",
      "Tutti i messaggi della conversazione corrente verranno eliminati e le impostazioni della modalità e del progetto rimarranno le stesse.Questa operazione non può essere annullata.",
      "Todas as mensagens da conversa actual serão eliminadas e as definições do modo e do projecto permanecem as mesmas.Esta operação não pode ser desfeita.",
      "현재 대화의 모든 메시지는 삭제되며 모드 및 프로젝트 설정은 동일하게 유지됩니다.이 작업은 취소할 수 없습니다."
    ],
    [
      "会删除所有角色与所有会话的记忆文件（含备份），角色提示词清空。对话记录与文件不受影响。此操作无法撤销。",
      "The memory files (including backups) of all roles and all sessions will be deleted, and the role prompt words will be emptied.Conversation records and files are not affected.This operation cannot be undone.",
      "すべてのロールとすべてのセッションのメモリファイル(バックアップを含む)が削除され、ロールプロンプトワードが空になります。会話レコードとファイルは影響を受けません。この操作は元に戻すことはできません。",
      "Die Speicherdateien (einschließlich Sicherungen) aller Rollen und aller Sitzungen werden gelöscht, und die Rollenaufforderungswörter werden geleert.Gesprächsaufzeichnungen und -dateien sind nicht betroffen.Dieser Vorgang kann nicht rückgängig gemacht werden.",
      "Файлы памяти (включая резервные копии) всех ролей и всех сеансов будут удалены, а слова в приглашении на роль будут удалены.Записи разговоров и файлы не затрагиваются.Эта операция не может быть отменена.",
      "Les fichiers de mémoire (y compris les sauvegardes) de tous les rôles et de toutes les sessions seront supprimés et les mots d'invite de rôle seront vidés.Les enregistrements et fichiers de conversation ne sont pas affectés.Cette opération ne peut pas être annulée.",
      "Se eliminarán los archivos de memoria (incluidas las copias de seguridad) de todos los roles y todas las sesiones, y se vaciarán las palabras de solicitud de rol.Los registros y archivos de conversaciones no se ven afectados.Esta operación no se puede deshacer.",
      "I file di memoria (inclusi i backup) di tutti i ruoli e tutte le sessioni verranno eliminati e le parole del prompt del ruolo verranno svuotate.I record e i file di conversazione non sono interessati.Questa operazione non può essere annullata.",
      "Os ficheiros de memória (incluindo cópias de segurança) de todas as funções e de todas as sessões serão eliminados e as palavras de aviso de função serão esvaziadas.Os registos e ficheiros de conversação não são afectados.Esta operação não pode ser desfeita.",
      "모든 역할 및 모든 세션의 메모리 파일(백업 포함)이 삭제되고 역할 프롬프트 단어가 비워집니다.대화 기록 및 파일은 영향을 받지 않습니다.이 작업은 취소할 수 없습니다."
    ],
    [
      "会把当前对话压缩成一段摘要放入新对话，保留任务目标与结论，模式与项目设置不变。",
      "The current dialogue will be compressed into a summary and put into a new dialogue, the task goals and conclusions will be retained, and the mode and project settings will remain unchanged.",
      "現在の対話は要約に圧縮され、新しい対話に入れられ、タスクの目標と結論は保持され、モードとプロジェクトの設定は変更されません。",
      "Der aktuelle Dialog wird zu einer Zusammenfassung komprimiert und in einen neuen Dialog gestellt, die Aufgabenziele und Schlussfolgerungen bleiben erhalten und die Modus- und Projekteinstellungen bleiben unverändert.",
      "Текущий диалог будет сведен к краткому изложению и помещен в новый диалог, цели задачи и выводы будут сохранены, а режим и настройки проекта останутся неизменными.",
      "Le dialogue actuel sera compressé en un résumé et placé dans un nouveau dialogue, les objectifs et les conclusions de la tâche seront conservés et les paramètres du mode et du projet resteront inchangés.",
      "El diálogo actual se comprimirá en un resumen y se colocará en un nuevo diálogo, se conservarán los objetivos y las conclusiones de la tarea y la configuración del modo y del proyecto permanecerán sin cambios.",
      "Il dialogo corrente sarà compresso in un riepilogo e inserito in un nuovo dialogo, gli obiettivi e le conclusioni del compito saranno mantenuti e le impostazioni della modalità e del progetto rimarranno invariate.",
      "O diálogo actual será comprimido num resumo e colocado num novo diálogo, os objectivos e as conclusões da tarefa serão mantidos e o modo e as configurações do projecto permanecerão inalterados.",
      "현재 대화는 요약으로 압축되어 새로운 대화에 투입되며 작업 목표와 결론은 유지되며 모드 및 프로젝트 설정은 변경되지 않습니다."
    ],
    [
      "会话不存在",
      "Session does not exist",
      "セッションが存在しない",
      "Sitzung existiert nicht",
      "Сессия не существует",
      "La session n'existe pas",
      "La sesión no existe",
      "La sessione non esiste",
      "Sessão não existe",
      "세션이 존재하지 않습니다."
    ],
    [
      "会话不存在或尚未保存",
      "The session does not exist or has not been saved",
      "セッションが存在しないか、保存されていません",
      "Die Sitzung existiert nicht oder wurde nicht gespeichert",
      "Сеанс не существует или не был сохранен",
      "La session n'existe pas ou n'a pas été enregistrée",
      "La sesión no existe o no se ha guardado",
      "La sessione non esiste o non è stata salvata",
      "A sessão não existe ou não foi guardada",
      "세션이 없거나 저장되지 않았습니다"
    ],
    [
      "会话模式",
      "Session mode",
      "セッションモード",
      "Sitzungsmodus",
      "Режим сеанса",
      "Mode de session",
      "Modo de sesión",
      "Modalità sessione",
      "Modo de sessão",
      "세션 모드"
    ],
    [
      "会话消息",
      "Session message",
      "セッションメッセージ",
      "Sitzungsnachricht",
      "Сообщение о сеансе",
      "Message de session",
      "Mensaje de sesión",
      "Messaggio sessione",
      "Mensagem da sessão",
      "세션 메시지"
    ],
    [
      "你",
      "you",
      "あなた",
      "Sie",
      "ты",
      "vous",
      "tú",
      "si",
      "você",
      "당신"
    ],
    [
      "例如：先给结论",
      "For example: first give the conclusion",
      "例：最初に結論を出します",
      "Zum Beispiel: Geben Sie zuerst die Schlussfolgerung",
      "Например: сначала дайте заключение",
      "Par exemple: donnez d'abord la conclusion",
      "Por ejemplo: primero dé la conclusión",
      "Ad esempio: prima dai la conclusione",
      "Por exemplo: primeiro dê a conclusão",
      "예를 들어:먼저 결론을 내리십시오"
    ],
    [
      "保存 Aelunae Code",
      "Save Aelunae Code",
      "Aelunaeコードを保存する",
      "Speichern Sie den Aelunae-Code",
      "Сохранить исходный код",
      "Enregistrer le Code d'Achat",
      "Guardar Código Aelunae",
      "Salva il codice Aelunae",
      "Salvar Código Aelunae",
      "Aelunae 코드 저장"
    ],
    [
      "保存任务",
      "Save task",
      "タスクの保存",
      "Aufgabe speichern",
      "Сохранить задачу",
      "Enregistrer la tâche",
      "Guardar tarea",
      "Salva attività",
      "Salvar tarefa",
      "작업 저장"
    ],
    [
      "保存失败：",
      "Save failed：",
      "保存に失敗しました：",
      "Speichern fehlgeschlagen：",
      "Сохранить не удалось：",
      "La sauvegarde a échoué：",
      "Guardar falló：",
      "Salvataggio non riuscito：",
      "Falha na gravação：",
      "저장 실패："
    ],
    [
      "保存渠道",
      "Save channel",
      "チャンネルを保存",
      "Kanal speichern",
      "Сохранить канал",
      "Enregistrer la chaîne",
      "Guardar canal",
      "Salva canale",
      "Salvar canal",
      "채널 저장"
    ],
    [
      "停止",
      "stop",
      "止まれ！",
      "anhalten",
      "остановка",
      "arrêter",
      "detener",
      "interrompere",
      "parar",
      "중지"
    ],
    [
      "停止当前任务",
      "Stop the current task",
      "現在のタスクを停止する",
      "Beenden der aktuellen Aufgabe",
      "Остановите текущую задачу",
      "Arrêter la tâche en cours",
      "Detener la tarea actual",
      "Interrompere l'attività corrente",
      "Parar a tarefa actual",
      "현재 작업 중지"
    ],
    [
      "停止执行",
      "Stop execution",
      "実行の停止",
      "Ausführung stoppen",
      "Остановить выполнение",
      "Arrêter l'exécution",
      "Detener la ejecución",
      "Interrompere l'esecuzione",
      "Parar a execução",
      "실행 중지"
    ],
    [
      "停止接收此渠道的新任务，已保存的会话保留。",
      "Stop receiving new tasks from this channel, and the saved sessions are retained.",
      "このチャネルからの新しいタスクの受信を停止すると、保存されたセッションは保持されます。",
      "Beenden Sie den Empfang neuer Aufgaben von diesem Kanal, und die gespeicherten Sitzungen werden beibehalten.",
      "Прекратите получать новые задания по этому каналу, и сохраненные сеансы будут сохранены.",
      "Arrêtez de recevoir de nouvelles tâches de ce canal et les sessions enregistrées sont conservées.",
      "Deje de recibir nuevas tareas de este canal y se conservarán las sesiones guardadas.",
      "Interrompere la ricezione di nuove attività da questo canale e le sessioni salvate vengono mantenute.",
      "Pare de receber novas tarefas deste canal e as sessões salvas serão mantidas.",
      "이 채널에서 새 작업 수신을 중지하면 저장된 세션이 유지됩니다."
    ],
    [
      "停用",
      "Disable",
      "無効にする",
      "Deaktivieren",
      "Отключить",
      "Désactiver",
      "Desactivar",
      "Disattiva",
      "Desativar",
      "비활성화"
    ],
    [
      "允许",
      "Allow",
      "許可する",
      "Erlauben",
      "разрешение",
      "Autoriser",
      "Permitir",
      "Permettere",
      "Permitir",
      "허용"
    ],
    [
      "允许 / 回答",
      "Allow / answer",
      "許可/回答",
      "Erlauben / antworten",
      "Разрешить / ответить",
      "Autoriser / répondre",
      "Permitir / responder",
      "Consenti / rispondi",
      "Permitir / responder",
      "허용/답변"
    ],
    [
      "允许执行",
      "Allow execution",
      "実行を許可する",
      "Ausführung zulassen",
      "Разрешить выполнение",
      "Autoriser l'exécution",
      "Permitir ejecución",
      "Consenti esecuzione",
      "Permitir execução",
      "실행 허용"
    ],
    [
      "允许触发任务的用户 ID（逗号分隔）",
      "The user ID that allows the task to be triggered (separated by commas)",
      "タスクをトリガーできるようにするユーザー ID(コンマで区切って)",
      "Die Benutzer-ID, mit der die Aufgabe ausgelöst werden kann (durch Kommas getrennt)",
      "Идентификатор пользователя, который позволяет запустить задачу (через запятую)",
      "L'ID utilisateur qui permet le déclenchement de la tâche (séparé par des virgules)",
      "El ID de usuario que permite activar la tarea (separados por comas)",
      "L'ID utente che consente l'attivazione dell'attività (separato da virgole)",
      "O ID de utilizador que permite que a tarefa seja accionada (separados por vírgulas)",
      "작업을 트리거할 수 있는 사용자 아이디(쉼표로 구분)"
    ],
    [
      "先做计划",
      "Make a plan first",
      "最初に計画を立てる",
      "Machen Sie zuerst einen Plan",
      "Сначала составьте план",
      "Faites d'abord un plan",
      "Haga un plan primero",
      "Fai un piano prima",
      "Faça um plano primeiro",
      "먼저 계획을 세우십시오"
    ],
    [
      "全部模型 · {0} 个",
      "All models · {0}",
      "すべてのモデル · {0}",
      "Alle Modelle · {0}",
      "Все модели · {0}",
      "Tous les modèles · {0}",
      "Todos los modelos · {0}",
      "Tutti i modelli · {0}",
      "Todos os modelos · {0}",
      "모든 모델 · {0}"
    ],
    [
      "六",
      "six",
      "シックス",
      "Six",
      "шесть",
      "six",
      "seis",
      "sei",
      "seis",
      "여섯"
    ],
    [
      "关闭截图",
      "Close screenshot",
      "スクリーンショットを閉じる",
      "Screenshot schließen",
      "Закрыть скриншот",
      "Fermer la capture d'écran",
      "Cerrar captura de pantalla",
      "Chiudi screenshot",
      "Fechar imagem",
      "스크린 샷 닫기"
    ],
    [
      "关闭窗口不会结束任务。点击托盘图标可以重新打开。",
      "Closing the window will not end the task.Click the tray icon to reopen.",
      "ウィンドウを閉じてもタスクは終了しません。トレイアイコンをクリックして再度開きます。",
      "Das Schließen des Fensters beendet die Aufgabe nicht.Klicken Sie auf das Taskleistensymbol, um es erneut zu öffnen.",
      "Закрытие окна не приведет к завершению выполнения задачи.Нажмите на значок в трее, чтобы снова открыть.",
      "La fermeture de la fenêtre ne mettra pas fin à la tâche.Cliquez sur l'icône de la barre d'état pour rouvrir.",
      "Cerrar la ventana no finalizará la tarea. Haga clic en el icono de la bandeja para volver a abrirla.",
      "La chiusura della finestra non terminerà l'attività. Fare clic sull'icona del vassoio per riaprire.",
      "Fechar a janela não encerrará a tarefa.clique no ícone da bandeja para reabrir.",
      "창을 닫으면 작업이 끝나지 않습니다.트레이 아이콘을 클릭하여 다시 엽니다."
    ],
    [
      "关闭输入框",
      "Close the input box",
      "入力ボックスを閉じます",
      "Schließen Sie das Eingabefeld",
      "Закройте поле ввода",
      "Fermez la zone de saisie",
      "Cierre el cuadro de entrada",
      "Chiudere la casella di input",
      "Fechar a caixa de entrada",
      "입력 상자를 닫습니다"
    ],
    [
      "关闭预览",
      "Close preview",
      "プレビューを閉じる",
      "Vorschau schließen",
      "Закрыть предварительный просмотр",
      "Fermer l'aperçu",
      "Cerrar vista previa",
      "Chiudi anteprima",
      "Fechar pré-visualização",
      "미리보기 닫기"
    ],
    [
      "内容",
      "content",
      "コンテンツ",
      "Inhalt",
      "содержание",
      "contenu",
      "contenido",
      "contenuto",
      "conteúdo",
      "내용"
    ],
    [
      "再显示 {2} 个文件",
      "Display {2} more files",
      "{2}より多くのファイルを表示する",
      "{2}-Dateien erneut anzeigen",
      "Снова отобразить {2} файлов",
      "Afficher à nouveau les fichiers {2}",
      "Mostrar {2} archivos de nuevo",
      "Visualizzare di nuovo i file {2}",
      "Mostrar novamente os ficheiros {2}",
      "{2} 파일을 다시 표시"
    ],
    [
      "创建目录",
      "Create directory",
      "ディレクトリを作成する",
      "Verzeichnis erstellen",
      "Создать каталог",
      "Créer un répertoire",
      "Crear directorio",
      "Crea directory",
      "Criar directório",
      "디렉토리 만들기"
    ],
    [
      "删除",
      "delete",
      "削除",
      "löschen",
      "стирать",
      "supprimer",
      "suprimir",
      "eliminare",
      "apagar",
      "삭제"
    ],
    [
      "删除 MCP",
      "Delete MCP",
      "MCPを削除する",
      "MCP löschen",
      "Удалить MCP",
      "Supprimer le MCP",
      "Eliminar MCP",
      "Elimina MCP",
      "Apagar MCP",
      "삭제"
    ],
    [
      "删除后，陪伴模式将不再检索这条内容。",
      "After deletion, Companion mode will no longer retrieve this content.",
      "削除後、コンパニオンモードはこのコンテンツを取得しなくなります。",
      "Nach dem Löschen ruft der Begleitmodus diesen Inhalt nicht mehr ab.",
      "После удаления этот контент больше не будет извлекаться в режиме компаньона.",
      "Après la suppression, le mode Compagnon ne récupérera plus ce contenu.",
      "Después de la eliminación, el modo complementario ya no recuperará este contenido.",
      "Dopo l'eliminazione, la modalità Companion non recupererà più questo contenuto.",
      "Após a eliminação, o modo complementar deixará de recuperar este conteúdo.",
      "삭제 후 컴패니언 모드는 더 이상 이 콘텐츠를 검색하지 않습니다."
    ],
    [
      "删除定时任务",
      "Delete scheduled tasks",
      "スケジュールされたタスクの削除",
      "Geplante Aufgaben löschen",
      "Удаление запланированных задач",
      "Supprimer des tâches planifiées",
      "Eliminar tareas programadas",
      "Elimina le attività pianificate",
      "Eliminar tarefas agendadas",
      "예약된 작업 삭제"
    ],
    [
      "删除文件",
      "Delete file",
      "ファイルの削除",
      "Datei löschen",
      "удалить файл",
      "Supprimer le fichier",
      "Eliminar archivo",
      "Elimina file",
      "Apagar ficheiro",
      "파일 삭제"
    ],
    [
      "删除这条记忆？",
      "Delete this memory?",
      "このメモリを削除しますか？",
      "Diese Erinnerung löschen?",
      "Удалить это воспоминание?",
      "Effacer cette mémoire?",
      "¿Borrar esta memoria?",
      "Cancellare questa memoria?",
      "Apagar esta memória?",
      "이 메모리를 삭제 하시겠습니까?"
    ],
    [
      "剩余 {0}k 触发自动压缩",
      "The remaining {0}k triggers automatic compression",
      "残りの{0}kは自動圧縮をトリガーします",
      "Der verbleibende {0}k löst die automatische Komprimierung aus",
      "Оставшиеся {0}k запускают автоматическое сжатие",
      "Le {0}k restant déclenche la compression automatique",
      "Los {0}k restantes activan la compresión automática",
      "Il restante {0}k innesca la compressione automatica",
      "O {0}k restante aciona a compressão automática",
      "나머지 {0} 천개 트리거 자동 압축"
    ],
    [
      "加载更多",
      "Load more",
      "より多くのロード",
      "Mehr laden",
      "Загружайте больше",
      "Charger plus",
      "Cargar más",
      "Carica di più",
      "Carregar mais",
      "더 보기"
    ],
    [
      "助手",
      "Assistant",
      "アシスタント",
      "Assistent",
      "Помощник",
      "Assistant",
      "Asistente",
      "Assistente",
      "Assistente",
      "어시스턴트"
    ],
    [
      "单次执行",
      "Single execution",
      "シングル実行",
      "Einmalige Ausführung",
      "Однократное выполнение",
      "Exécution unique",
      "Ejecución única",
      "Singola esecuzione",
      "Execução única",
      "단일 실행"
    ],
    [
      "历史",
      "history",
      "歴史",
      "Geschichte",
      "история",
      "histoire",
      "historia",
      "storia",
      "história",
      "역사"
    ],
    [
      "压缩会话",
      "Compress session",
      "セッションの圧縮",
      "Sitzung komprimieren",
      "Сжатие сеанса",
      "Session de compression",
      "Comprimir sesión",
      "Comprimi sessione",
      "Comprimir sessão",
      "세션 압축"
    ],
    [
      "压缩完成，原文已备份",
      "The compression is complete, the original text has been backed up",
      "圧縮が完了し、元のテキストがバックアップされました",
      "Die Komprimierung ist abgeschlossen, der Originaltext wurde gesichert",
      "Сжатие завершено, сохранена резервная копия исходного текста",
      "La compression est terminée, le texte original a été sauvegardé",
      "La compresión se ha completado, se ha hecho una copia de seguridad del texto original",
      "La compressione è completa, il testo originale è stato eseguito il backup",
      "A compressão está completa, o texto original foi feito backup",
      "압축이 완료,원본 텍스트가 백업되었습니다"
    ],
    [
      "压缩未完成",
      "Compression is not completed",
      "圧縮が完了していません",
      "Die Komprimierung ist nicht abgeschlossen",
      "Сжатие не завершено",
      "La compression n'est pas terminée",
      "La compresión no se ha completado",
      "La compressione non è completata",
      "A compressão não está concluída",
      "압축이 완료되지 않았습니다"
    ],
    [
      "原会话已删除，附件已丢弃",
      "The original session has been deleted and the attachment has been discarded",
      "元のセッションが削除され、添付ファイルが破棄されました",
      "Die ursprüngliche Sitzung wurde gelöscht und der Anhang verworfen",
      "Исходный сеанс был удален, а вложение удалено",
      "La session d'origine a été supprimée et la pièce jointe a été supprimée",
      "Se eliminó la sesión original y se descartó el archivo adjunto.",
      "La sessione originale è stata eliminata e l'allegato è stato scartato",
      "A sessão original foi eliminada e o anexo foi eliminado",
      "원래 세션이 삭제되고 첨부 파일이 삭제되었습니다"
    ],
    [
      "原始大小",
      "Original size",
      "元のサイズ",
      "Originalgröße",
      "Оригинальный размер",
      "Taille originale",
      "Tamaño original",
      "Formato originale",
      "Tamanho Original",
      "원래 크기"
    ],
    [
      "原对话为空，已直接清空",
      "The original dialogue is empty, it has been emptied directly",
      "元の対話は空です、それは直接空にされています",
      "Der ursprüngliche Dialog ist leer, er wurde direkt geleert",
      "Исходный диалог пуст, он был опорожнен непосредственно",
      "Le dialogue d'origine est vide, il a été vidé directement",
      "El diálogo original está vacío, se ha vaciado directamente",
      "Il dialogo originale è vuoto, è stato svuotato direttamente",
      "O diálogo original está vazio, foi esvaziado directamente",
      "원래 대화는 비어,그것은 직접 비워되었습니다"
    ],
    [
      "取消执行",
      "Cancel execution",
      "実行をキャンセルする",
      "Ausführung abbrechen",
      "Отменить выполнение",
      "Annuler l'exécution",
      "Cancelar ejecución",
      "Annulla esecuzione",
      "Cancelar execução",
      "실행 취소"
    ],
    [
      "取消换行",
      "Cancel line wrapping",
      "行の折り返しをキャンセルする",
      "Zeilenumbruch abbrechen",
      "Отменить перенос строк",
      "Annuler le retour à la ligne",
      "Cancelar envoltura de línea",
      "Annulla il line wrapping",
      "Cancelar a quebra de linha",
      "줄 바꿈 취소"
    ],
    [
      "另一个任务正在同一项目文件夹中执行，请等待它结束",
      "Another task is being executed in the same project folder, please wait for it to end",
      "同じプロジェクトフォルダで別のタスクが実行されています。",
      "Eine andere Aufgabe wird im selben Projektordner ausgeführt, bitte warten Sie, bis sie beendet ist",
      "В той же папке проекта выполняется другая задача, пожалуйста, дождитесь ее завершения",
      "Une autre tâche est en cours d'exécution dans le même dossier de projet, veuillez attendre qu'elle se termine",
      "Se está ejecutando otra tarea en la misma carpeta del proyecto, espere a que finalice",
      "Un'altra attività viene eseguita nella stessa cartella del progetto, attendere che finisca",
      "Outra tarefa está sendo executada na mesma pasta do projeto, aguarde até que ela termine",
      "다른 작업이 동일한 프로젝트 폴더에서 실행되고 있습니다."
    ],
    [
      "另一个任务正在操控电脑，请等待它结束或先停止它",
      "Another task is controlling the computer, please wait for it to end or stop it first",
      "別のタスクは、コンピュータを制御している、それが終了するか、最初にそれを停止するのを待ってください",
      "Eine andere Aufgabe ist die Steuerung des Computers.bitte warten Sie, bis er beendet ist, oder stoppen Sie ihn zuerst",
      "Другой задачей является управление компьютером, пожалуйста, дождитесь его завершения или сначала остановите",
      "Une autre tâche consiste à contrôler l'ordinateur, attendez qu'il se termine ou arrêtez-le d'abord",
      "Otra tarea es controlar la computadora, espere a que termine o deténgala primero",
      "Un altro compito è il controllo del computer, si prega di attendere che finisca o si fermi prima",
      "Outra tarefa é controlar o computador, aguarde que ele termine ou pare primeiro",
      "다른 작업은 컴퓨터를 제어하는 것입니다,이 종료하거나 먼저 중지 할 때까지 기다려주십시오"
    ],
    [
      "另一个任务正在该项目文件夹中执行，请等待它结束后再撤销",
      "Another task is being executed in the project folder, please wait for it to end before undoing it",
      "プロジェクトフォルダ内で別のタスクが実行されているので、元に戻す前に終了するのを待ってください",
      "Eine andere Aufgabe wird im Projektordner ausgeführt.bitte warten Sie, bis sie beendet ist, bevor Sie sie rückgängig machen",
      "В папке проекта выполняется другая задача, пожалуйста, дождитесь ее завершения, прежде чем отменять",
      "Une autre tâche est en cours d'exécution dans le dossier du projet, veuillez attendre qu'elle se termine avant de l'annuler",
      "Se está ejecutando otra tarea en la carpeta del proyecto, espere a que finalice antes de deshacerla",
      "Un'altra attività viene eseguita nella cartella del progetto, attendere che finisca prima di annullarla",
      "Outra tarefa está sendo executada na pasta do projeto, aguarde até que ela termine antes de desfazê-la",
      "다른 작업은 프로젝트 폴더에서 실행되고,그것을 실행 취소하기 전에 종료 될 때까지 기다려주십시오"
    ],
    [
      "只清除此项程序记忆",
      "Only clear the memory of this program",
      "このプログラムのメモリのみをクリアします",
      "Löschen Sie nur den Speicher dieses Programms",
      "Только очистите память этой программы",
      "Effacez uniquement la mémoire de ce programme",
      "Solo borre la memoria de este programa",
      "Cancella solo la memoria di questo programma",
      "Apenas limpe a memória deste programa",
      "이 프로그램의 메모리 만 지우십시오"
    ],
    [
      "只读分析",
      "Read-only analysis",
      "読み取り専用分析",
      "Schreibgeschützte Analyse",
      "Анализ только для чтения",
      "Analyse en lecture seule",
      "Análisis de solo lectura",
      "Analisi di sola lettura",
      "Análise somente leitura",
      "읽기 전용 분석"
    ],
    [
      "只读分析，给出实施与验证步骤",
      "Read-only analysis, implementation and verification steps are given",
      "読み取り専用の分析、実装、および検証の手順が示されています",
      "Schreibgeschützte Analyse-, Implementierungs- und Verifizierungsschritte werden angegeben",
      "Приведены доступные только для чтения этапы анализа, внедрения и верификации",
      "Les étapes d'analyse, de mise en œuvre et de vérification en lecture seule sont données",
      "Se dan pasos de análisis, implementación y verificación de solo lectura",
      "Vengono fornite le fasi di analisi, implementazione e verifica in sola lettura",
      "São fornecidas etapas de análise, execução e verificação apenas de leitura",
      "읽기 전용 분석,구현 및 검증 단계가 제공됩니다"
    ],
    [
      "只读检查，报告问题与证据",
      "Read-only inspection, report problems and evidence",
      "読み取り専用の検査、レポートの問題と証拠",
      "Schreibgeschützte Inspektion, Probleme melden und Beweise",
      "Проверка только для чтения, сообщение о проблемах и доказательствах",
      "Inspection en lecture seule, signaler les problèmes et les preuves",
      "Inspección de solo lectura, informe de problemas y pruebas",
      "Ispezione di sola lettura, problemi di segnalazione e prove",
      "Inspeção só de leitura, comunicação de problemas e provas",
      "읽기 전용 검사,보고서 문제 및 증거"
    ],
    [
      "同一服务商下的模型 ID 不能重复",
      "The model ID under the same service provider cannot be repeated",
      "同じサービスプロバイダーの下のモデルIDを繰り返すことはできません",
      "Die Modell-ID unter demselben Dienstanbieter kann nicht wiederholt werden",
      "Идентификатор модели у одного и того же поставщика услуг не может быть повторен",
      "L'ID de modèle sous le même fournisseur de services ne peut pas être répété",
      "El ID del modelo en el mismo proveedor de servicios no se puede repetir",
      "L'ID modello sotto lo stesso fornitore di servizi non può essere ripetuto",
      "O ID do modelo no mesmo prestador de serviços não pode ser repetido",
      "동일한 서비스 공급자 아래의 모델 아이디를 반복할 수 없습니다"
    ],
    [
      "后续请求将使用",
      "Subsequent requests will use",
      "それ以降の要求では、",
      "Nachfolgende Anfragen werden verwendet",
      "Последующие запросы будут использовать",
      "Les demandes suivantes utiliseront",
      "Las solicitudes posteriores utilizarán",
      "Le richieste successive utilizzeranno",
      "Os pedidos subsequentes serão utilizados",
      "후속 요청은 다음을 사용합니다"
    ],
    [
      "后续请求已应用模型支持的执行思考配置。",
      "Subsequent requests have applied the execution thinking configuration supported by the model.",
      "その後の要求では、モデルでサポートされている実行思考構成が適用されています。",
      "Nachfolgende Anforderungen haben die vom Modell unterstützte Ausführungsdenkkonfiguration angewendet.",
      "В последующих запросах была применена конфигурация execution thinking, поддерживаемая моделью.",
      "Les demandes suivantes ont appliqué la configuration de réflexion d'exécution prise en charge par le modèle.",
      "Las solicitudes posteriores han aplicado la configuración de pensamiento de ejecución admitida por el modelo.",
      "Le richieste successive hanno applicato la configurazione di pensiero di esecuzione supportata dal modello.",
      "As solicitações subsequentes aplicaram a configuração de pensamento de execução suportada pelo modelo.",
      "후속 요청은 모델에서 지원하는 실행 사고 구성을 적용했습니다."
    ],
    [
      "后续请求已按模型能力关闭额外推理。",
      "Subsequent requests have turned off additional inference according to model capabilities.",
      "後続の要求では、モデルの機能に応じて追加の推論がオフになっています。",
      "Nachfolgende Anforderungen haben die zusätzliche Inferenz gemäß den Modellfunktionen deaktiviert.",
      "Последующие запросы отключили дополнительный вывод в соответствии с возможностями модели.",
      "Les demandes suivantes ont désactivé l'inférence supplémentaire en fonction des capacités du modèle.",
      "Las solicitudes posteriores han desactivado la inferencia adicional de acuerdo con las capacidades del modelo.",
      "Le richieste successive hanno disattivato l'inferenza aggiuntiva in base alle funzionalità del modello.",
      "As solicitações subsequentes desativaram a inferência adicional de acordo com as capacidades do modelo.",
      "후속 요청은 모델 기능에 따라 추가 추론을 해제했습니다."
    ],
    [
      "启动、语言与输入行为",
      "Startup, language, and input behavior",
      "起動、言語、および入力の動作",
      "Start, Sprache und Eingabeverhalten",
      "Запуск, язык и поведение при вводе данных",
      "Comportement de démarrage, de langue et d'entrée",
      "Inicio, lenguaje y comportamiento de entrada",
      "Avvio, linguaggio e comportamento di input",
      "Inicialização, linguagem e comportamento de entrada",
      "시작,언어 및 입력 동작"
    ],
    [
      "启动时加载状态失败：",
      "Loading status failed at startup：",
      "起動時に読み込み状態に失敗しました：",
      "Ladezustand beim Start fehlgeschlagen：",
      "Сбой в состоянии загрузки при запуске：",
      "Échec du chargement au démarrage：",
      "Estado de carga fallido al inicio：",
      "Stato di caricamento non riuscito all'avvio：",
      "Falha no estado de carregamento no arranque：",
      "시작 시 로드 상태 실패："
    ],
    [
      "启用 {6}",
      "Enable {6}",
      "{6}を有効にする",
      "Aktivieren {6}",
      "Включить {6}",
      "Activer {6}",
      "Habilitar {6}",
      "Abilita {6}",
      "Activar {6}",
      "사용 {6}"
    ],
    [
      "命令无效",
      "Invalid command",
      "無効なコマンド",
      "Ungültiger Befehl",
      "Недопустимая команда",
      "Commande non valide",
      "Comando no válido",
      "Comando non valido",
      "Comando inválido",
      "잘못된 명령"
    ],
    [
      "四",
      "four",
      "四",
      "vier",
      "четыре",
      "quatre",
      "cuatro",
      "quattro",
      "quatro",
      "넷"
    ],
    [
      "回复不存在",
      "Reply does not exist",
      "返信が存在しません",
      "Antwort existiert nicht",
      "Ответа не существует",
      "La réponse n'existe pas",
      "La respuesta no existe",
      "La risposta non esiste",
      "A resposta não existe",
      "응답이 존재하지 않습니다."
    ],
    [
      "回复完成",
      "Reply completed",
      "返信完了",
      "Antwort abgeschlossen",
      "Ответ завершен",
      "Réponse complétée",
      "Respuesta completada",
      "Risposta completata",
      "Resposta concluída",
      "회신 완료"
    ],
    [
      "回复已复制",
      "Reply has been copied",
      "返信がコピーされました",
      "Antwort wurde kopiert",
      "Ответ был скопирован",
      "La réponse a été copiée",
      "La respuesta ha sido copiada",
      "La risposta è stata copiata",
      "A resposta foi copiada",
      "회신이 복사되었습니다."
    ],
    [
      "回复操作",
      "Reply operation",
      "返信操作",
      "Antwortvorgang",
      "Операция ответа",
      "Opération de réponse",
      "Operación de respuesta",
      "Operazione di risposta",
      "Operação de resposta",
      "응답 작업"
    ],
    [
      "回答",
      "answer",
      "ともかく",
      "Antwort",
      "ответ",
      "réponse",
      "respuesta",
      "risposta",
      "resposta",
      "답변"
    ],
    [
      "图片",
      "picture",
      "絵",
      "Bild",
      "картинка",
      "image",
      "imagen",
      "foto",
      "imagem",
      "그림"
    ],
    [
      "图片操作",
      "Picture operation",
      "映像操作",
      "Bildoperation",
      "Работа с изображением",
      "Opération d'image",
      "Operación de imagen",
      "Operazione dell'immagine",
      "Operação de imagem",
      "그림 가동"
    ],
    [
      "图片无法读取",
      "The picture cannot be read",
      "映像は読むことができません",
      "Das Bild kann nicht gelesen werden",
      "Изображение не поддается прочтению",
      "L'image ne peut pas être lue",
      "La imagen no se puede leer",
      "L'immagine non può essere letta",
      "A imagem não pode ser lida",
      "그림을 읽을 수 없습니다"
    ],
    [
      "图片查看",
      "Picture view",
      "映像の眺め",
      "Bildansicht",
      "Просмотр изображения",
      "Vue d'image",
      "Vista de imagen",
      "Vista immagine",
      "Vista da imagem",
      "그림 전망"
    ],
    [
      "图片需要小于 3 MB",
      "The picture needs to be less than 3 MB",
      "画像は3MB未満である必要があります",
      "Das Bild muss kleiner als 3 MB sein",
      "Размер изображения должен быть не более 3 МБ",
      "L'image doit être inférieure à 3 Mo",
      "La imagen debe tener menos de 3 MB",
      "L'immagine deve essere inferiore a 3 MB",
      "A imagem tem de ser inferior a 3 MB",
      "사진 3 메가바이트 미만이어야합니다"
    ],
    [
      "在",
      "in",
      "で",
      "in",
      "в",
      "dans",
      "en",
      "in",
      "em",
      "그 안에"
    ],
    [
      "基础",
      "basic",
      "基本的な",
      "grundlegende",
      "основа",
      "basique",
      "básico",
      "base",
      "básico",
      "기본"
    ],
    [
      "复制内容过长或无效",
      "The copied content is too long or invalid",
      "コピーされたコンテンツが長すぎるか無効です",
      "Der kopierte Inhalt ist zu lang oder ungültig",
      "Скопированный контент слишком длинный или недействительный",
      "Le contenu copié est trop long ou invalide",
      "El contenido copiado es demasiado largo o no válido",
      "Il contenuto copiato è troppo lungo o non valido",
      "O conteúdo copiado é demasiado longo ou inválido",
      "복사한 내용이 너무 길거나 잘못되었습니다"
    ],
    [
      "复制失败：",
      "Copy failed：",
      "コピーに失敗しました：",
      "Kopieren fehlgeschlagen：",
      "Ошибка копирования：",
      "Échec de la copie：",
      "Error de copia：",
      "Copia non riuscita：",
      "Falha na cópia：",
      "복사 실패："
    ],
    [
      "大文件 · 只读",
      "Large files * read-only",
      "大きなファイル•読み取り専用",
      "Große Dateien * schreibgeschützt",
      "Большие файлы * доступны только для чтения",
      "Fichiers volumineux * lecture seule",
      "Archivos grandes * de solo lectura",
      "File di grandi dimensioni * sola lettura",
      "Ficheiros grandes * apenas leitura",
      "대용량 파일*읽기 전용"
    ],
    [
      "失败",
      "failed",
      "失敗しました",
      "ausgefallen",
      "неудача",
      "échec",
      "fallido",
      "riuscire",
      "falha",
      "실패"
    ],
    [
      "子代理已完成 ·",
      "The sub-agent has been completed ·",
      "サブエージェントが完了しました ·",
      "Der Subagent wurde abgeschlossen ·",
      "Работа с субагентом завершена ·",
      "Le sous-agent est terminé ·",
      "El subagente se ha completado ·",
      "Il sub-agente è stato completato ·",
      "O subagente foi concluído ·",
      "하위 에이전트가 완료되었습니다 ·"
    ],
    [
      "子代理模型服务商已停用",
      "The sub-agent model service provider has been disabled",
      "サブエージェントモデルサービスプロバイダーが無効になっています",
      "Der Dienstanbieter des Subagenten-Modells wurde deaktiviert",
      "Поставщик услуг субагентской модели был отключен",
      "Le fournisseur de services du modèle de sous-agent a été désactivé",
      "El proveedor de servicios del modelo de subagente se ha deshabilitado",
      "Il provider di servizi modello sub-agente è stato disabilitato",
      "O fornecedor de serviços do modelo de subagente foi desactivado",
      "하위 에이전트 모델 서비스 공급자를 사용할 수 없습니다"
    ],
    [
      "定时任务已完成：",
      "Scheduled task completed：",
      "スケジュールされたタスクが完了：",
      "Geplante Aufgabe abgeschlossen：",
      "Запланированная задача выполнена：",
      "Tâche planifiée terminée：",
      "Tarea programada completada：",
      "Attività pianificata completata：",
      "Tarefa agendada concluída：",
      "예약된 작업 완료："
    ],
    [
      "审批 ·",
      "Approval ·",
      "承認 ·",
      "Genehmigung ·",
      "одобрять ·",
      "Homologation ·",
      "Homologación ·",
      "Approvazione ·",
      "Homologação ·",
      "승인 ·"
    ],
    [
      "审批后执行",
      "Executed after approval",
      "承認後に実行",
      "Ausführung nach Genehmigung",
      "Выполняется после утверждения",
      "Exécuté après approbation",
      "Ejecutado después de la aprobación",
      "Eseguito dopo approvazione",
      "Executado após aprovação",
      "승인 후 실행"
    ],
    [
      "审批设置：",
      "Approval settings：",
      "承認設定：",
      "Genehmigungseinstellungen：",
      "Параметры утверждения：",
      "Paramètres d'approbation：",
      "Configuración de aprobación：",
      "Impostazioni di approvazione：",
      "Definições de aprovação：",
      "승인 설정："
    ],
    [
      "对话已变化，请重新打开会话",
      "The conversation has changed, please reopen the conversation",
      "会話が変更されましたので、会話を再開してください",
      "Die Konversation hat sich geändert, bitte öffnen Sie die Konversation erneut",
      "Тема разговора изменилась, пожалуйста, возобновите его",
      "La conversation a changé, veuillez rouvrir la conversation",
      "La conversación ha cambiado, vuelva a abrirla. ",
      "La conversazione è cambiata, si prega di riaprire la conversazione",
      "A conversa mudou, por favor, reabra a conversa",
      "대화가 변경되었으므로 대화를 다시 여십시오"
    ],
    [
      "对话已在重置期间开始执行，请稍后再试",
      "The conversation has started during the reset, please try again later",
      "リセット中に会話が開始されましたので、後で再試行してください",
      "Die Konversation wurde während des Zurücksetzens gestartet, bitte versuchen Sie es später erneut",
      "Разговор начался во время перезагрузки, пожалуйста, повторите попытку позже",
      "La conversation a commencé pendant la réinitialisation, veuillez réessayer plus tard",
      "La conversación ha comenzado durante el reinicio, inténtelo de nuevo más tarde. ",
      "La conversazione è iniziata durante il reset, riprova più tardi",
      "A conversa começou durante a redefinição, tente novamente mais tarde",
      "재설정 중에 대화가 시작되었으므로 나중에 다시 시도하십시오"
    ],
    [
      "对话已清空",
      "Conversation has been cleared",
      "会話がクリアされました",
      "Konversation wurde gelöscht",
      "Разговор был разрешен",
      "La conversation a été effacée",
      "La conversación ha sido aclarada",
      "La conversazione è stata cancellata",
      "A conversa foi esclarecida",
      "대화가 삭제되었습니다."
    ],
    [
      "对话消息 · {0} 条",
      "Dialogue message * {0}",
      "·{0}",
      "Dialognachrichten · {0}",
      "Диалоговые сообщения · {0}",
      "Messages de dialogue · {0}",
      "Mensajes de diálogo * {0}",
      "Messaggi di dialogo * {0}",
      "Mensagens de diálogo * {0}",
      "대화 메시지*{0}"
    ],
    [
      "对齐辅助线",
      "Align the auxiliary line",
      "補助線を揃える",
      "Hilfslinie ausrichten",
      "Выровняйте вспомогательную линию",
      "Alignez la ligne auxiliaire",
      "Alinee la línea auxiliar",
      "Allineare la linea ausiliaria",
      "Alinhar a linha auxiliar",
      "보조 라인 정렬"
    ],
    [
      "寻找相关检查，执行并报告结果",
      "Find relevant inspections, perform and report results",
      "関連する検査を見つけ、結果を実行し、報告する",
      "Relevante Inspektionen finden, Ergebnisse durchführen und melden",
      "Находите соответствующие проверки, проводите их и сообщайте о результатах",
      "Trouvez des inspections pertinentes, effectuez et rapportez les résultats",
      "Encuentre inspecciones relevantes, realice e informe los resultados",
      "Trova le ispezioni pertinenti, esegui e riporta i risultati",
      "Encontrar inspecções relevantes, executar e reportar resultados",
      "관련 검사 찾기,수행 및 결과보고"
    ],
    [
      "导出文档",
      "Export document",
      "文書のエクスポート",
      "Ausfuhrdokument",
      "Экспортный документ",
      "Document d'exportation",
      "Exportar documento",
      "Esporta documento",
      "Documento de exportação",
      "문서 내보내기"
    ],
    [
      "将停止后续所有计划触发，已保存的历史记录一并删除。",
      "All subsequent scheduled triggers will be stopped, and the saved history will be deleted together.",
      "それ以降のスケジュールされたトリガーはすべて停止され、保存された履歴は一緒に削除されます。",
      "Alle nachfolgenden geplanten Auslöser werden gestoppt und der gespeicherte Verlauf wird zusammen gelöscht.",
      "Все последующие запланированные триггеры будут остановлены, а сохраненная история будет удалена вместе с ними.",
      "Tous les déclencheurs planifiés suivants seront arrêtés et l'historique enregistré sera supprimé ensemble.",
      "Todos los activadores programados posteriores se detendrán y el historial guardado se eliminará juntos.",
      "Tutti i trigger pianificati successivi verranno interrotti e la cronologia salvata verrà eliminata insieme.",
      "Todos os acionadores programados subsequentes serão interrompidos e o histórico salvo será excluído em conjunto.",
      "모든 후속 예약 트리거가 중지되고 저장된 기록이 함께 삭제됩니다."
    ],
    [
      "尚无执行记录。",
      "There is no execution record yet.",
      "実行記録はまだありません。",
      "Es gibt noch keine Ausführungsaufzeichnung.",
      "Записей о выполнении пока нет.",
      "Il n'y a pas encore d'enregistrement d'exécution.",
      "Aún no hay registro de ejecución.",
      "Non c'è ancora alcun record di esecuzione.",
      "Ainda não há registo de execução.",
      "아직 실행 기록이 없습니다."
    ],
    [
      "尚无用量",
      "No dosage yet",
      "まだ投与量はありません",
      "Noch keine Dosierung",
      "Дозы пока нет",
      "Pas encore de dosage",
      "Sin dosis todavía",
      "Nessun dosaggio ancora",
      "Ainda não existe dosagem",
      "아직 복용량 없음"
    ],
    [
      "尚有未保存的修改",
      "There are still unsaved changes",
      "まだ保存されていない変更があります",
      "Es gibt noch nicht gespeicherte Änderungen",
      "Все еще есть несохраненные изменения",
      "Il y a encore des modifications non enregistrées",
      "Todavía hay cambios sin guardar",
      "Ci sono ancora cambiamenti non salvati",
      "Ainda há alterações não salvas",
      "아직 저장되지 않은 변경 사항이 있습니다"
    ],
    [
      "展开",
      "expand",
      "展開",
      "erweitern",
      "развертывать",
      "développer",
      "expandir",
      "espandere",
      "expandir",
      "확장"
    ],
    [
      "工作区文件可能由 AI 生成。只打开你确认安全的文件。",
      "The workspace file may be generated by AI.Only open the files that you confirm are safe.",
      "ワークスペースファイルは、AIによって生成されてもよい。安全であることを確認したファイルのみを開きます。",
      "Die Arbeitsbereichsdatei kann von AI generiert werden.Öffnen Sie nur die Dateien, von denen Sie bestätigen, dass sie sicher sind.",
      "Файл рабочей области может быть сгенерирован с помощью искусственного интеллекта.Открывайте только те файлы, безопасность которых вы подтвердили.",
      "Le fichier d'espace de travail peut être généré par l'IA.N'ouvrez que les fichiers dont vous confirmez qu'ils sont sûrs.",
      "El archivo del espacio de trabajo puede ser generado por IA.Abra solo los archivos que confirme que son seguros.",
      "Il file workspace può essere generato da AI.Apri solo i file che confermi siano sicuri.",
      "O ficheiro do espaço de trabalho pode ser gerado pela IA.Abra apenas os ficheiros que confirmar serem seguros.",
      "작업 공간 파일은 인공 지능에 의해 생성 될 수 있습니다.안전하다는 것을 확인한 파일만 엽니다."
    ],
    [
      "工具执行记录",
      "Tool execution record",
      "ツール実行記録",
      "Aufzeichnung der Werkzeugleistung",
      "Запись о выполнении инструмента",
      "Enregistrement de l'exécution de l'outil",
      "Registro de ejecución de herramientas",
      "Record di esecuzione dello strumento",
      "Registo de execução da ferramenta",
      "도구 실행 기록"
    ],
    [
      "工具调用",
      "Tool call",
      "ツールコール",
      "Werkzeuganruf",
      "Вызов инструмента",
      "Appel d'outil",
      "Llamada a la herramienta",
      "Chiamata strumento",
      "Chamada de Ferramenta",
      "도구 호출"
    ],
    [
      "已保存到",
      "Saved to",
      "に保存",
      "Gespeichert in",
      "Сохраненный для",
      "Enregistré dans",
      "Guardado en",
      "Salvato a",
      "Salvo em",
      "에 저장"
    ],
    [
      "已修改 {1} 个文件",
      "{1} files have been modified",
      "{1}ファイルが変更されました",
      "{1} Dateien wurden geändert",
      "{1} файлы были изменены",
      "{1} fichiers ont été modifiés",
      "{1} archivos han sido modificados",
      "{1} i file sono stati modificati",
      "{1} os ficheiros foram modificados",
      "{1} 파일이 수정되었습니다."
    ],
    [
      "已停止",
      "Stopped",
      "停止しました",
      "Rte",
      "Остановился",
      "Arrêté",
      "Detenido",
      "Interrompere",
      "Parado",
      "중지됨"
    ],
    [
      "已停止生成",
      "Stopped generating",
      "生成を停止しました",
      "Angehalten zu generieren",
      "Перестал генерировать",
      "Arrêt de la génération",
      "Dejó de generar",
      "Smesso di generare",
      "Parou de gerar",
      "생성 중지"
    ],
    [
      "已停用",
      "Disabled",
      "無効",
      "Behinderte",
      "Нетрудоспособный",
      "Désactivé",
      "Discapacitados",
      "Disabilita",
      "Deficientes",
      "사용 안 함"
    ],
    [
      "已允许",
      "Allowed",
      "許可される",
      "Dürfen",
      "Допустимый",
      "Autorisé",
      "Permitido",
      "Permettere",
      "Permitido",
      "허용"
    ],
    [
      "已切换模型 ·",
      "Switched model ·",
      "切り替えモデル ·",
      "Geschaltetes Modell ·",
      "Переключенная модель ·",
      "Modèle commuté ·",
      "Modelo conmutado ·",
      "Modello commutato ·",
      "Modelo comutado ·",
      "전환 모델 ·"
    ],
    [
      "已加入待命（第 {0} 条）",
      "Added to standby (article {0})",
      "スタンバイに参加しています（第{0}条）",
      "Hat sich der Bereitschaft angeschlossen (Artikel {0})",
      "Перешел в режим ожидания (артикул {0})",
      "A rejoint le standby (article {0})",
      "Se ha incorporado a la lista de espera (artículo {0})",
      "Ha aderito allo stand-by (articolo {0})",
      "Aderiu à lista de espera (artigo {0})",
      "대기 상태에 합류했습니다(기사 {0})"
    ],
    [
      "已加入待命，当前回复结束后自动发送",
      "Has been added to standby, and will be sent automatically after the current reply is over",
      "スタンバイに追加されており、現在の応答が終了した後に自動的に送信されます",
      "Wurde zum Standby hinzugefügt und wird automatisch gesendet, nachdem die aktuelle Antwort beendet ist",
      "Был переведен в режим ожидания и будет отправлен автоматически после завершения текущего ответа",
      "A été ajouté au mode veille et sera envoyé automatiquement une fois la réponse en cours terminée",
      "Se ha agregado al modo de espera y se enviará automáticamente una vez finalizada la respuesta actual. ",
      "È stato aggiunto in standby e verrà inviato automaticamente dopo la risposta corrente è finita",
      "Foi adicionado ao modo de espera e será enviado automaticamente após o término da resposta atual",
      "대기 모드로 추가되었으며 현재 회신이 끝난 후 자동으로 전송됩니다"
    ],
    [
      "已加载 {0}% · 下滑继续",
      "Loaded {0}% · Continue down",
      "{0}%*減少が続く",
      "Geladen {0}% * Rückgang setzt sich fort",
      "Загружено на {0}% · Снижение продолжается",
      "Chargé {0} · * La baisse se poursuit",
      "Cargado {0}% · La disminución continúa",
      "Caricato {0} · * Declino continua",
      "Carregado {0}% · declínio continua",
      "로드 {0}%*감소 계속"
    ],
    [
      "已压缩为摘要，保留任务目标与结论",
      "Has been compressed into a summary, retaining the mission objectives and conclusions",
      "ミッションの目的と結論を保持し、要約に圧縮されています",
      "Wurde zu einer Zusammenfassung komprimiert, wobei die Missionsziele und Schlussfolgerungen beibehalten wurden",
      "Была сведена в краткое изложение с сохранением целей миссии и выводов",
      "A été compressé en un résumé, conservant les objectifs et les conclusions de la mission",
      "Se ha comprimido en un resumen, conservando los objetivos y conclusiones de la misión. ",
      "È stato compresso in una sintesi, mantenendo gli obiettivi e le conclusioni della missione",
      "Foi comprimido num resumo, mantendo os objectivos e conclusões da missão",
      "임무 목표와 결론을 유지하면서 요약으로 압축되었습니다."
    ],
    [
      "已取消",
      "cancelled",
      "キャンセルされました",
      "annullieren",
      "отмененный",
      "annulé",
      "cancelado",
      "annullare",
      "cancelado",
      "취소"
    ],
    [
      "已启用",
      "Enabled",
      "有効になっている",
      "Aktiviert",
      "Включенный",
      "Activé",
      "Habilitado",
      "Abilitato",
      "Activado",
      "사용"
    ],
    [
      "已完成",
      "completed",
      "完成しました",
      "abgeschlossen",
      "завершенный",
      "terminé",
      "completado",
      "completato",
      "concluído",
      "완료"
    ],
    [
      "已导入，运行适配待接入",
      "Imported, running adaptation to be accessed",
      "アクセスされるべき輸入された、連続した適応",
      "Importierte, laufende Anpassung, auf die zugegriffen werden soll",
      "Импортированная, запущенная адаптация для доступа",
      "Adaptation importée et en cours d'exécution pour y accéder",
      "Adaptación importada y en ejecución a la que se debe acceder",
      "Importato, adattamento in esecuzione a cui accedere",
      "Adaptação importada e em execução a aceder",
      "액세스 할 가져온 실행중인 적응"
    ],
    [
      "已拒绝",
      "Rejected",
      "拒否されました",
      "Abgelehnt",
      "Отклоненный",
      "Rejeté",
      "Rechazado",
      "Respingere",
      "Rejeitado",
      "거부됨"
    ],
    [
      "已有任务正在执行",
      "Existing tasks are being executed",
      "既存のタスクが実行されています",
      "Bestehende Aufgaben werden ausgeführt",
      "Существующие задачи выполняются",
      "Les tâches existantes sont en cours d'exécution",
      "Se están ejecutando las tareas existentes",
      "Le attività esistenti vengono eseguite",
      "As tarefas existentes estão a ser executadas",
      "기존 작업이 실행 중입니다"
    ],
    [
      "已有任务正在执行，请等待或停止后重试",
      "An existing task is being executed, please wait or stop and try again",
      "既存のタスクが実行されている場合は、待機または停止してから再試行してください",
      "Eine bestehende Aufgabe wird ausgeführt, bitte warten Sie oder stoppen Sie und versuchen Sie es erneut",
      "Выполняется существующая задача, пожалуйста, подождите или остановитесь и повторите попытку",
      "Une tâche existante est en cours d'exécution, veuillez patienter ou arrêter et réessayer",
      "Se está ejecutando una tarea existente, espere o deténgase e inténtelo de nuevo",
      "È in esecuzione un'attività esistente, attendere o interrompere e riprovare",
      "Uma tarefa existente está a ser executada, aguarde ou pare e tente novamente",
      "기존 작업이 실행 중입니다."
    ],
    [
      "已添加 {0} 个 MCP 配置",
      "{0} MCP configurations have been added",
      "{0}MCP構成が追加されました",
      "{0} MCP-Konfigurationen wurden hinzugefügt",
      "Добавлены конфигурации MCP {0}",
      "{0} Configurations MCP ont été ajoutées",
      "Se han agregado {0} configuraciones MCP",
      "{0} Sono state aggiunte configurazioni MCP",
      "Foram adicionadas {0} configurações MCP",
      "{0} 구성 추가 되었습니다."
    ],
    [
      "已清除",
      "Cleared",
      "クリア",
      "Deaktiviert",
      "Очищенный",
      "Apurés",
      "Despejado",
      "Chiaro",
      "Apuradas",
      "삭제"
    ],
    [
      "已清除程序记忆",
      "Program memory has been cleared",
      "プログラムメモリがクリアされました",
      "Programmspeicher wurde gelöscht",
      "Память программы была очищена",
      "La mémoire du programme a été effacée",
      "Se borró la memoria del programa",
      "La memoria del programma è stata cancellata",
      "A memória do programa foi apagada",
      "프로그램 메모리가 지워졌습니다."
    ],
    [
      "已用 0 · 剩余等待首次请求",
      "Used 0 · remaining waiting for the first request",
      "使用された0·最初の要求を待っている残り",
      "Verwendet 0 * verbleibend Warten auf die erste Anfrage",
      "Используется значение 0 · оставшееся время ожидания первого запроса",
      "Utilisé 0 * restant en attente de la première demande",
      "Usado 0 * restante a la espera de la primera solicitud",
      "Usato 0 * rimanente in attesa della prima richiesta",
      "Usado 0 * restante aguardando o primeiro pedido",
      "사용 된 0*첫 번째 요청을 기다리는 나머지"
    ],
    [
      "已用 {0} · 剩余 {1}",
      "Used {0} · remaining {1}",
      "中古{0}·残り{1}",
      "Gebraucht {0} · Rest {1}",
      "Использовано {0} · Осталось {1}",
      "Utilisé {0} · Restant {1}",
      "Usado {0} * Restante {1}",
      "Usato {0} * Rimanente {1}",
      "Usado {0} * Restante {1}",
      "중고 {0}*나머지 {1}"
    ],
    [
      "已结束",
      "Ended",
      "終了しました",
      "Enden",
      "Законченный",
      "Terminé",
      "Finalizado",
      "Conclusasi",
      "Encerrado",
      "종료"
    ],
    [
      "已超过自动压缩阈值",
      "The automatic compression threshold has been exceeded",
      "自動圧縮しきい値を超えました",
      "Die automatische Komprimierungsschwelle wurde überschritten",
      "Превышен порог автоматического сжатия",
      "Le seuil de compression automatique a été dépassé",
      "Se ha superado el umbral de compresión automática",
      "La soglia di compressione automatica è stata superata",
      "O limiar de compressão automática foi excedido",
      "자동 압축 임계값이 초과되었습니다"
    ],
    [
      "已选择“{0}”。是否生效以模型实际能力和后续请求反馈为准。",
      "“{0}\" has been selected.Whether it takes effect is subject to the actual capabilities of the model and subsequent requests for feedback.",
      "\"{0}\"が選ばれました。それが有効になるかどうかは、モデルの実際の機能とその後のフィードバックの要求に左右されます。",
      "\"{0}\" wurde ausgewählt.Ob es wirksam wird, hängt von den tatsächlichen Fähigkeiten des Modells und nachfolgenden Anfragen nach Feedback ab.",
      "был выбран “{0}”.Вступит ли это в силу, зависит от реальных возможностей модели и последующих запросов на обратную связь.",
      "“{0} \" a été sélectionné.La prise d'effet dépend des capacités réelles du modèle et des demandes ultérieures de commentaires.",
      "Se ha seleccionado \"{0}\".Si entra en vigor está sujeto a las capacidades reales del modelo y las solicitudes posteriores de comentarios.",
      "” {0} \" è stato selezionato.Se ha effetto è soggetto alle effettive capacità del modello e alle successive richieste di feedback.",
      "Foi seleccionado \"{0}\".A sua produção de efeitos está sujeita às capacidades reais do modelo e aos pedidos subsequentes de feedback.",
      "\"{0}\"가 선택되었습니다.적용 여부는 모델의 실제 기능과 후속 피드백 요청에 따라 달라집니다."
    ],
    [
      "已重置并继承摘要",
      "The summary has been reset and inherited",
      "概要がリセットされ、継承されました",
      "Die Zusammenfassung wurde zurückgesetzt und geerbt",
      "Сводка была сброшена и унаследована",
      "Le résumé a été réinitialisé et hérité",
      "El resumen se ha restablecido y heredado.",
      "Il riepilogo è stato reimpostato ed ereditato",
      "O resumo foi reposto e herdado",
      "요약이 다시 설정되고 상속되었습니다"
    ],
    [
      "帮我整理这些资料，先梳理重点与结构：",
      "Help me organize this information, first sort out the key points and structure：",
      "私はこの情報を整理し、最初のキーポイントと構造を整理するのに役立ちます：",
      "Helfen Sie mir, diese Informationen zu organisieren, sortieren Sie zuerst die wichtigsten Punkte und Strukturen：",
      "Помогите мне систематизировать эту информацию, сначала разберитесь с ключевыми моментами и структурой：",
      "Aidez-moi à organiser ces informations, d'abord trier les points clés et la structure：",
      "Ayúdame a organizar esta información, primero clasifique los puntos clave y la estructura：",
      "Aiutami a organizzare queste informazioni, prima di ordinare i punti chiave e la struttura：",
      "Ajude-me a organizar essas informações, primeiro classifique os pontos - chave e a estrutura：",
      "이 정보를 정리하고 핵심 포인트와 구조를 먼저 정리하는 데 도움이됩니다："
    ],
    [
      "常用指令",
      "Common instructions",
      "共通の指示",
      "Allgemeine Anweisungen",
      "Общие инструкции",
      "Instructions communes",
      "Instrucciones comunes",
      "Istruzioni comuni",
      "Instruções comuns",
      "일반적인 지침"
    ],
    [
      "平台",
      "platform",
      "プラットフォーム",
      "Plattform",
      "платформа",
      "plateforme",
      "plataforma",
      "piattaforma",
      "plataforma",
      "플랫폼"
    ],
    [
      "并行子代理与并行度",
      "Parallel sub-agents and parallelism",
      "並列サブエージェントと並列処理",
      "Parallele Subagenten und Parallelität",
      "Параллельные субагенты и параллелизм",
      "Sous-agents parallèles et parallélisme",
      "Subagentes paralelos y paralelismo",
      "Sotto-agenti paralleli e parallelismo",
      "Subagentes paralelos e paralelismo",
      "병렬 하위 에이전트 및 병렬 처리"
    ],
    [
      "开始任务",
      "Start the task",
      "タスクの開始",
      "Starten Sie die Aufgabe",
      "Запустите задачу",
      "Démarrer la tâche",
      "Iniciar la tarea",
      "Avviare l'attività",
      "Iniciar a tarefa",
      "작업 시작"
    ],
    [
      "开始当前模式下的对话",
      "Start a conversation in the current mode",
      "現在のモードで会話を開始する",
      "Starten Sie eine Konversation im aktuellen Modus",
      "Начните разговор в текущем режиме",
      "Démarrer une conversation dans le mode actuel",
      "Iniciar una conversación en el modo actual",
      "Avviare una conversazione nella modalità corrente",
      "Iniciar uma conversa no modo actual",
      "현재 모드에서 대화 시작"
    ],
    [
      "当前模型不支持所选推理策略；保留模型实际可用配置。",
      "The current model does not support the selected inference strategy; the actual available configuration of the model is retained.",
      "現在のモデルは選択した推論戦略をサポートしておらず、モデルの実際の使用可能な構成は保持されます。",
      "Das aktuelle Modell unterstützt die ausgewählte Inferenzstrategie nicht; die tatsächlich verfügbare Konfiguration des Modells bleibt erhalten.",
      "Текущая модель не поддерживает выбранную стратегию логического вывода; сохраняется фактическая доступная конфигурация модели.",
      "Le modèle actuel ne prend pas en charge la stratégie d'inférence sélectionnée; la configuration réelle disponible du modèle est conservée.",
      "El modelo actual no admite la estrategia de inferencia seleccionada; se conserva la configuración real disponible del modelo.",
      "Il modello corrente non supporta la strategia di inferenza selezionata; la configurazione effettiva disponibile del modello viene mantenuta.",
      "O modelo actual não suporta a estratégia de inferência seleccionada; a configuração real disponível do modelo é mantida.",
      "현재 모델은 선택된 추론 전략을 지원하지 않습니다.모델의 실제 사용 가능한 구성은 유지됩니다."
    ],
    [
      "当前模型服务商已停用",
      "The current model service provider has been disabled",
      "現在のモデルサービスプロバイダが無効になっています",
      "Der aktuelle Modelldienstanbieter wurde deaktiviert",
      "Поставщик услуг текущей модели был отключен",
      "Le fournisseur de services de modèle actuel a été désactivé",
      "El modelo actual de proveedor de servicios ha sido deshabilitado",
      "Il provider di servizi modello corrente è stato disabilitato",
      "O modelo actual de prestador de serviços foi desativado",
      "현재 모델 서비스 공급자를 사용할 수 없습니다"
    ],
    [
      "思源黑体",
      "Noto Sans SC",
      "Noto Sans SC",
      "Noto Sans SC",
      "Noto Sans SC",
      "Noto Sans SC",
      "Noto Sans SC",
      "Noto Sans SC",
      "Noto Sans SC",
      "Noto Sans SC"
    ],
    [
      "思考强度",
      "Thinking intensity",
      "思考の強さ",
      "Denkintensität",
      "Интенсивность мышления",
      "Intensité de la pensée",
      "Intensidad del pensamiento",
      "Intensità del pensiero",
      "Intensidade do pensamento",
      "사고 강도"
    ],
    [
      "恢复会话",
      "Resume session",
      "セッションの再開",
      "Sitzung fortsetzen",
      "Возобновить сеанс",
      "Reprendre la session",
      "Reanudar sesión",
      "Riprendi sessione",
      "Retomar sessão",
      "세션 재개"
    ],
    [
      "所有文件",
      "All files",
      "すべてのファイル",
      "Alle Dateien",
      "Все файлы",
      "Tous les fichiers",
      "Todos los archivos",
      "Tutti i file",
      "Todos os ficheiros",
      "모든 파일"
    ],
    [
      "手动",
      "manual",
      "マニュアル",
      "Manual",
      "ручной",
      "manuel",
      "manual de instrucciones",
      "manuale",
      "manual",
      "수동"
    ],
    [
      "手动编辑",
      "Manual editing",
      "手動編集",
      "Manuelle Bearbeitung",
      "Ручное редактирование",
      "Édition manuelle",
      "Edición manual",
      "Editing manuale",
      "Edição Manual",
      "수동 편집"
    ],
    [
      "打开",
      "open",
      "オープン",
      "öffnen",
      "включить",
      "ouvert",
      "abierto",
      "aprire",
      "aberto",
      "오픈"
    ],
    [
      "打开主页",
      "Open homepage",
      "ホームページを開く",
      "Homepage öffnen",
      "Открыть домашнюю страницу",
      "Ouvrir la page d'accueil",
      "Abrir página de inicio",
      "Apri homepage",
      "Abrir página inicial",
      "홈페이지 열기"
    ],
    [
      "打开文件会运行程序",
      "Opening the file will run the program",
      "ファイルを開くと、プログラムが実行されます",
      "Durch Öffnen der Datei wird das Programm ausgeführt",
      "Открытие файла приведет к запуску программы",
      "L'ouverture du fichier exécutera le programme",
      "Al abrir el archivo, se ejecutará el programa.",
      "Aprendo il file verrà eseguito il programma",
      "Abrir o arquivo executará o programa",
      "파일을 열면 프로그램이 실행됩니다"
    ],
    [
      "打开链接失败：",
      "Failed to open the link：",
      "リンクを開くことができませんでした：",
      "Link konnte nicht geöffnet werden：",
      "Не удалось открыть ссылку：",
      "Impossible d'ouvrir le lien：",
      "Error al abrir el enlace：",
      "Apertura del collegamento non riuscita：",
      "Falha ao abrir o link：",
      "링크를 열지 못했습니다.："
    ],
    [
      "打断并立即发送",
      "Interrupt and send immediately",
      "中断し、すぐに送って下さい",
      "Unterbrechen und sofort senden",
      "Прервать и отправить немедленно",
      "Interrompre et envoyer immédiatement",
      "Interrumpa y envíe de inmediato",
      "Interrompere e inviare immediatamente",
      "Interromper e enviar imediatamente",
      "인터럽트 및 즉시 보내기"
    ],
    [
      "执行中",
      "In execution",
      "実行中",
      "In Ausführung",
      "В процессе исполнения",
      "En exécution",
      "En ejecución",
      "In esecuzione",
      "Em execução",
      "실행 중"
    ],
    [
      "执行中，结果将在完成后显示。",
      "During execution, the result will be displayed after completion.",
      "実行中は、完了後に結果が表示されます。",
      "Während der Ausführung wird das Ergebnis nach Abschluss angezeigt.",
      "Во время выполнения результат будет отображен после завершения.",
      "Pendant l'exécution, le résultat sera affiché une fois terminé.",
      "Durante la ejecución, el resultado se mostrará una vez finalizado.",
      "Durante l'esecuzione, il risultato verrà visualizzato dopo il completamento.",
      "Durante a execução, o resultado será exibido após a conclusão.",
      "실행 중에 완료 후 결과가 표시됩니다."
    ],
    [
      "执行任务 · 操作需审批",
      "Perform tasks · Operations need to be approved",
      "タスクの実行*操作を承認する必要があります",
      "Aufgaben ausführen * Vorgänge müssen genehmigt werden",
      "Выполнение задач · Операции должны быть одобрены",
      "Effectuer des tâches · Les opérations doivent être approuvées",
      "Realizar tareas * Las operaciones deben ser aprobadas",
      "Eseguire attività * Le operazioni devono essere approvate",
      "Executar tarefas * as operações têm de ser aprovadas",
      "작업 수행*작업 승인 필요"
    ],
    [
      "执行完成",
      "Execution completed",
      "実行完了",
      "Ausführung abgeschlossen",
      "Выполнение завершено",
      "Exécution terminée",
      "Ejecución completada",
      "Esecuzione completata",
      "Execução concluída",
      "실행 완료"
    ],
    [
      "执行时间",
      "Execution time",
      "実行時間",
      "Ausführungszeit",
      "Время выполнения",
      "Temps d'exécution",
      "Tiempo de ejecución",
      "Tempo di esecuzione",
      "Tempo de execução",
      "실행 시간"
    ],
    [
      "执行权限",
      "Execution authority",
      "実行権限",
      "Vollstreckungsbehörde",
      "Исполнительный орган",
      "Autorité d'exécution",
      "Autoridad de ejecución",
      "Autorità di esecuzione",
      "Autoridade de execução",
      "실행 권한"
    ],
    [
      "扩展",
      "Extensions",
      "拡張機能",
      "Erweiterungen",
      "Расширения",
      "Extensions",
      "Extensiones",
      "Estensioni",
      "Extensões",
      "확장"
    ],
    [
      "扩展能力与可复用技能",
      "Scalable and reusable skills",
      "スケーラブルで再利用可能なスキル",
      "Skalierbare und wiederverwendbare Fähigkeiten",
      "Масштабируемые и многократно используемые навыки",
      "Compétences évolutives et réutilisables",
      "Habilidades escalables y reutilizables",
      "Competenze scalabili e riutilizzabili",
      "Competências escaláveis e reutilizáveis",
      "확장 가능하고 재사용 가능한 기술"
    ],
    [
      "找不到对应的用户消息",
      "The corresponding user message could not be found",
      "対応するユーザーメッセージが見つかりませんでした",
      "Die entsprechende Benutzermeldung konnte nicht gefunden werden",
      "Не удалось найти соответствующее сообщение пользователя",
      "Le message utilisateur correspondant n'a pas pu être trouvé",
      "No se pudo encontrar el mensaje de usuario correspondiente",
      "Impossibile trovare il messaggio utente corrispondente",
      "A mensagem de utilizador correspondente não foi encontrada",
      "해당 사용자 메시지를 찾을 수 없습니다"
    ],
    [
      "把较早的对话折叠成摘要，保留目标与结论",
      "Fold the earlier dialogue into a summary, retaining the goals and conclusions",
      "以前の対話を要約に折り込み、目標と結論を保持します",
      "Falten Sie den früheren Dialog in eine Zusammenfassung, wobei Sie die Ziele und Schlussfolgerungen beibehalten",
      "Сведите предыдущий диалог в краткое изложение, сохранив цели и выводы",
      "Pliez le dialogue précédent en un résumé, en conservant les objectifs et les conclusions",
      "Incorpore el diálogo anterior en un resumen, conservando los objetivos y las conclusiones. ",
      "Piegare il dialogo precedente in una sintesi, mantenendo gli obiettivi e le conclusioni",
      "Dobre o diálogo anterior em um resumo, mantendo os objetivos e as conclusões",
      "목표 및 결론을 유지,요약으로 이전 대화를 접어"
    ],
    [
      "拖动编辑栏",
      "Drag the edit bar",
      "編集バーをドラッグします",
      "Ziehen Sie die Bearbeitungsleiste",
      "Перетащите панель редактирования",
      "Faites glisser la barre d'édition",
      "Arrastra la barra de edición",
      "Trascinare la barra di modifica",
      "Arraste a barra de edição",
      "편집 막대 드래그"
    ],
    [
      "拖动输入框",
      "Drag the input box",
      "入力ボックスをドラッグします",
      "Ziehen Sie das Eingabefeld",
      "Перетащите поле ввода",
      "Faites glisser la zone de saisie",
      "Arrastre el cuadro de entrada",
      "Trascinare la casella di input",
      "Arraste a caixa de entrada",
      "입력 상자를 드래그합니다"
    ],
    [
      "拖动这一栏",
      "Drag this column",
      "この列をドラッグします",
      "Ziehen Sie diese Spalte",
      "Перетащите этот столбец",
      "Faites glisser cette colonne",
      "Arrastre esta columna",
      "Trascina questa colonna",
      "Arraste esta coluna",
      "이 열을 끕니다"
    ],
    [
      "指令、Skills 与插件",
      "Instructions, Skills and plug-ins",
      "手順、スキル、プラグイン",
      "Anleitungen, Skills und Plug-Ins",
      "Инструкции, навыки и подключаемые модули",
      "Instructions, compétences et plug-ins",
      "Instrucciones, Habilidades y complementos",
      "Istruzioni, competenze e plug-in",
      "Instruções, competências e plug-ins",
      "지침,기술 및 플러그인"
    ],
    [
      "指令说明",
      "Instruction description",
      "命令の説明",
      "Beschreibung der Anleitung",
      "Описание инструкции",
      "Description de l'instruction",
      "Descripción de la instrucción",
      "Descrizione dell'istruzione",
      "Descrição da instrução",
      "지시 묘사"
    ],
    [
      "按间隔重复",
      "Repeat at intervals",
      "間隔で繰り返す",
      "In Intervallen wiederholen",
      "Повторяйте с интервалами",
      "Répétez à intervalles réguliers",
      "Repita a intervalos",
      "Ripetere ad intervalli",
      "Repetir em intervalos",
      "간격으로 반복"
    ],
    [
      "按需读取使用说明",
      "Read the instructions on demand",
      "必要に応じて指示を読む",
      "Lesen Sie die Anweisungen auf Anfrage",
      "Ознакомьтесь с инструкциями по запросу",
      "Lire les instructions sur demande",
      "Lea las instrucciones a pedido",
      "Leggi le istruzioni su richiesta",
      "Leia as instruções sob demanda",
      "주문형 지침 읽기"
    ],
    [
      "换行",
      "Wrap",
      "ラップ",
      "Wickeln",
      "Заворачивать",
      "Envelopper",
      "Envoltura",
      "Avvolgere",
      "Envoltório",
      "포장"
    ],
    [
      "推理强度保存失败：",
      "Reasoning strength failed to save：",
      "推論の強さは保存に失敗しました：",
      "Argumentationsstärke konnte nicht gerettet werden：",
      "Сила разума не смогла спасти：",
      "La force de raisonnement n'a pas réussi à sauver：",
      "La fuerza de razonamiento no logró salvar：",
      "La forza di ragionamento non è riuscita a salvare：",
      "A força do raciocínio não conseguiu salvar：",
      "추론 강도를 저장하지 못했습니다："
    ],
    [
      "搜索 MCP 服务",
      "Search for MCP services",
      "MCPサービスの検索",
      "Suche nach MCP-Diensten",
      "Поиск услуг MCP",
      "Rechercher des services MCP",
      "Buscar servicios de MCP",
      "Ricerca di servizi MCP",
      "Procurar serviços MCP",
      "서비스 검색"
    ],
    [
      "搜索人物、偏好或目标",
      "Search for people, preferences, or goals",
      "人、好み、または目標を検索する",
      "Suche nach Personen, Vorlieben oder Zielen",
      "Поиск людей, предпочтений или целей",
      "Rechercher des personnes, des préférences ou des objectifs",
      "Búsqueda de personas, preferencias u objetivos",
      "Ricerca di persone, preferenze o obiettivi",
      "Procurar pessoas, preferências ou objetivos",
      "사람,선호도 또는 목표 검색"
    ],
    [
      "搜索会话",
      "Search session",
      "検索セッション",
      "Suchsitzung",
      "Сеанс поиска",
      "Session de recherche",
      "Sesión de búsqueda",
      "Sessione di ricerca",
      "Sessão de pesquisa",
      "검색 세션"
    ],
    [
      "搜索记忆",
      "Search memory",
      "検索メモリ",
      "Speicher durchsuchen",
      "Поиск в памяти",
      "Mémoire de recherche",
      "Memoria de búsqueda",
      "Ricerca memoria",
      "Procurar memória",
      "검색 메모리"
    ],
    [
      "操作审批 ·",
      "Operation approval ·",
      "操作の承認 ·",
      "Betriebsgenehmigung ·",
      "Одобрение эксплуатации ·",
      "Approbation d'opération ·",
      "Aprobación de la operación ·",
      "Approvazione dell'operazione ·",
      "Aprovação da operação ·",
      "운영 승인 ·"
    ],
    [
      "支持的附件",
      "Supported attachments",
      "サポートされている添付ファイル",
      "Unterstützte Anhänge",
      "Поддерживаемые вложения",
      "Pièces jointes prises en charge",
      "Archivos adjuntos compatibles",
      "Allegati supportati",
      "Anexos suportados",
      "지원되는 첨부 파일"
    ],
    [
      "收起回复",
      "Put away the reply",
      "返信を片付ける",
      "Legen Sie die Antwort weg",
      "Отложите этот ответ",
      "Rangez la réponse",
      "Guarda la respuesta",
      "Metti via la risposta",
      "Guarde a resposta",
      "응답을 치워"
    ],
    [
      "放回输入框",
      "Put back in the input box",
      "入力ボックスに戻す",
      "Zurück in das Eingabefeld setzen",
      "Поместите обратно в поле ввода",
      "Remettre dans la zone de saisie",
      "Vuelva a colocarlo en el cuadro de entrada",
      "Rimetti nella casella di input",
      "Voltar a colocar na caixa de entrada",
      "입력 상자에 다시 넣어"
    ],
    [
      "整理资料",
      "Organize data",
      "データの整理",
      "Daten organisieren",
      "Упорядочивание данных",
      "Organiser les données",
      "Organizar datos",
      "Organizzare i dati",
      "Organizar dados",
      "데이터 구성"
    ],
    [
      "文件超过",
      "File more than",
      "ファイル以上",
      "Datei mehr als",
      "Файл больше, чем",
      "Déposer plus de",
      "Presentar más de",
      "File più di",
      "Arquivo mais de",
      "파일 이상"
    ],
    [
      "文件过大（文档 20 MB、音视频 200 MB 以内）",
      "The file is too large (document 20 MB, audio and video within 200 MB)",
      "ファイルが大きすぎます（ドキュメント20MB、オーディオとビデオ200MB以内）",
      "Die Datei ist zu groß (Dokument 20 MB, Audio und Video innerhalb von 200 MB)",
      "Файл слишком большой (документ размером 20 МБ, аудио и видео в пределах 200 МБ)",
      "Le fichier est trop volumineux (document de 20 Mo, audio et vidéo à moins de 200 Mo)",
      "El archivo es demasiado grande (documento de 20 MB, audio y video de menos de 200 MB)",
      "Il file è troppo grande (documento 20 MB, audio e video entro 200 MB)",
      "O ficheiro é demasiado grande (documento 20 MB, áudio e vídeo dentro de 200 MB)",
      "파일이 너무 큽니다(문서 20 메가바이트,200 메가바이트 내의 오디오 및 비디오)"
    ],
    [
      "文件追踪：",
      "Document tracking：",
      "文書の追跡：",
      "Dokumentenverfolgung：",
      "Отслеживание документов：",
      "Suivi des documents：",
      "Seguimiento de documentos：",
      "Tracciamento dei documenti：",
      "Acompanhamento de documentos：",
      "문서 추적："
    ],
    [
      "新增记忆",
      "Add memory",
      "メモリの追加",
      "Speicher hinzufügen",
      "Добавить память",
      "Ajouter de la mémoire",
      "Añadir memoria",
      "Aggiungi memoria",
      "Adicionar memória",
      "메모리 추가"
    ],
    [
      "新建定时任务",
      "Create a new scheduled task",
      "新しいスケジュールされたタスクを作成する",
      "Erstellen einer neuen geplanten Aufgabe",
      "Создайте новую запланированную задачу",
      "Créer une nouvelle tâche planifiée",
      "Crear una nueva tarea programada",
      "Creare una nuova attività pianificata",
      "Criar uma nova tarefa agendada",
      "예약된 새 작업 만들기"
    ],
    [
      "新文件已更新 · 编辑草稿保留",
      "The new file has been updated · Edit the draft and keep it",
      "新しいファイルが更新されました·下書きを編集して保持します",
      "Die neue Datei wurde aktualisiert · Bearbeiten Sie den Entwurf und behalten Sie ihn",
      "Новый файл был обновлен · Отредактируйте черновик и сохраните его",
      "Le nouveau fichier a été mis à jour * Modifiez le brouillon et conservez-le",
      "El nuevo archivo se ha actualizado · Edite el borrador y consérvelo",
      "Il nuovo file è stato aggiornato * Modificare la bozza e conservarla",
      "O novo arquivo foi atualizado * edite o rascunho e mantenha-o",
      "새 파일이 업데이트되었습니다·초안을 편집하고 유지"
    ],
    [
      "新的记忆",
      "New memory",
      "新しいメモリ",
      "Neuer Speicher",
      "Новая память",
      "Nouvelle mémoire",
      "Nueva memoria",
      "Nuova memoria",
      "Nova memória",
      "새 메모리"
    ],
    [
      "无效的会话数据",
      "Invalid session data",
      "無効なセッションデータ",
      "Ungültige Sitzungsdaten",
      "Недопустимые данные сеанса",
      "Données de session non valides",
      "Datos de sesión no válidos",
      "Dati di sessione non validi",
      "Dados de sessão inválidos",
      "잘못된 세션 데이터"
    ],
    [
      "无效的开关值",
      "Invalid switch value",
      "無効なスイッチ値",
      "Ungültiger Schalterwert",
      "Недопустимое значение переключателя",
      "Valeur de commutateur non valide",
      "Valor de conmutación no válido",
      "Valore switch non valido",
      "Valor inválido do interruptor",
      "잘못된 스위치 값"
    ],
    [
      "无效的接续设置",
      "Invalid connection setting",
      "無効な接続設定",
      "Ungültige Verbindungseinstellung",
      "Недопустимая настройка подключения",
      "Paramètre de connexion non valide",
      "Configuración de conexión no válida",
      "Impostazione di connessione non valida",
      "Configuração de conexão inválida",
      "잘못된 연결 설정"
    ],
    [
      "日",
      "day",
      "日",
      "Tag",
      "день",
      "jour",
      "día",
      "giorno",
      "dia",
      "일"
    ],
    [
      "文档、研究与桌面协作",
      "Everyday tasks, documents, research and desktop assistance",
      "日常業務、文書作成、調査、デスクトップ操作の支援",
      "Alltagsaufgaben, Dokumente, Recherche und Desktop-Hilfe",
      "Повседневные задачи, документы, исследования и помощь на рабочем столе",
      "Tâches quotidiennes, documents, recherche et assistance sur le bureau",
      "Tareas diarias, documentos, investigación y asistencia en el escritorio",
      "Attività quotidiane, documenti, ricerca e assistenza sul desktop",
      "Tarefas diárias, documentos, pesquisa e assistência na área de trabalho",
      "일상 업무, 문서 작성, 조사 및 데스크톱 지원"
    ],
    [
      "显示主窗口",
      "Show main window",
      "メインウィンドウを表示",
      "Hauptfenster anzeigen",
      "Показать главное окно",
      "Afficher la fenêtre principale",
      "Mostrar ventana principal",
      "Mostra finestra principale",
      "Mostrar a janela principal",
      "메인 창 표시"
    ],
    [
      "显示回复",
      "Show reply",
      "返信を表示",
      "Antwort anzeigen",
      "Показать ответ",
      "Afficher la réponse",
      "Mostrar respuesta",
      "Mostra risposta",
      "Mostrar resposta",
      "답장 표시"
    ],
    [
      "智能策略：当前步骤保留通用模型的推理配置。",
      "Intelligent strategy: The current step retains the inference configuration of the common model.",
      "インテリジェント戦略:現在のステップでは、共通モデルの推論構成が保持されます。",
      "Intelligente Strategie: Der aktuelle Schritt behält die Inferenzkonfiguration des gemeinsamen Modells bei.",
      "Интеллектуальная стратегия: На текущем шаге сохраняется конфигурация логического вывода общей модели.",
      "Stratégie intelligente: L'étape actuelle conserve la configuration d'inférence du modèle commun.",
      "Estrategia inteligente: El paso actual conserva la configuración de inferencia del modelo común.",
      "Strategia intelligente: il passaggio corrente mantiene la configurazione di inferenza del modello comune.",
      "Estratégia inteligente: o passo actual mantém a configuração de inferência do modelo comum.",
      "지능형 전략:현재 단계는 공통 모델의 추론 구성을 유지합니다."
    ],
    [
      "暂无会话",
      "No session yet",
      "セッションはまだありません",
      "Noch keine Sitzung",
      "Еще не было сеанса",
      "Pas encore de session",
      "Aún no hay sesión",
      "Ancora nessuna sessione",
      "Ainda não há sessão",
      "아직 세션 없음"
    ],
    [
      "暂无子代理任务",
      "No child agent task yet",
      "子エージェントタスクはまだありません",
      "Noch keine untergeordnete Agentenaufgabe",
      "Пока нет задачи дочернего агента",
      "Pas encore de tâche d'agent enfant",
      "Aún no hay tarea de agente secundario",
      "Nessuna attività di agente figlio ancora",
      "Nenhuma tarefa de agente filho ainda",
      "아직 자식 에이전트 작업이 없습니다"
    ],
    [
      "暂无已导入的",
      "No imported yet",
      "まだインポートされていません",
      "Noch nicht importiert",
      "Пока ничего не импортировано",
      "Pas encore importé",
      "Aún no importado",
      "Non ancora importato",
      "Ainda não foi importado",
      "아직 수입되지 않음"
    ],
    [
      "暂时没有可截图的窗口。打开应用后刷新。",
      "There is no window to take screenshots for the time being.Refresh after opening the app.",
      "当分の間スクリーンショットを撮るためのウィンドウはありません。アプリを開いた後に更新します。",
      "Es gibt vorerst kein Fenster zum Aufnehmen von Screenshots.Aktualisieren Sie nach dem Öffnen der App.",
      "В настоящее время нет окна для создания скриншотов.Обновите после открытия приложения.",
      "Il n'y a pas de fenêtre pour prendre des captures d'écran pour le moment.Actualisez après avoir ouvert l'application.",
      "No hay ventana para tomar capturas de pantalla por el momento.Actualice después de abrir la aplicación.",
      "Non c'è nessuna finestra per prendere screenshot per il momento.Aggiorna dopo aver aperto l'app.",
      "Por enquanto, não existe uma janela para tirar capturas de ecrã.Atualize após abrir o aplicativo.",
      "당분간 스크린샷을 찍을 수 있는 창은 없습니다.앱을 연 후 새로 고칩니다."
    ],
    [
      "更改预览：{0}",
      "Preview of changes: {0}",
      "変更のプレビュー：{0}",
      "Vorschau der Änderungen: {0}",
      "Предварительный просмотр изменений: {0}",
      "Aperçu des modifications: {0}",
      "Vista previa de los cambios: {0}",
      "Anteprima delle modifiche: {0}",
      "Pré-visualização das alterações: {0}",
      "변경 사항 미리보기:{0}"
    ],
    [
      "最多 8 个附件，其中图片最多 4 张",
      "Up to 8 attachments, including up to 4 pictures",
      "最大8つの添付ファイル、最大4つの写真を含む",
      "Bis zu 8 Anhänge, darunter bis zu 4 Bilder",
      "До 8 вложений, включая до 4 фотографий",
      "Jusqu'à 8 pièces jointes, dont jusqu'à 4 images",
      "Hasta 8 archivos adjuntos, incluidas hasta 4 imágenes",
      "Fino a 8 allegati, tra cui fino a 4 immagini",
      "Até 8 anexos, incluindo até 4 Fotografias",
      "최대 4 장의 사진을 포함하여 최대 8 개의 첨부 파일"
    ],
    [
      "服务名称、模型 ID 和显示名称不能为空",
      "The service name, model ID, and display name cannot be empty",
      "サービス名、モデルID、および表示名を空にすることはできません",
      "Der Dienstname, die Modell-ID und der Anzeigename dürfen nicht leer sein",
      "Название службы, идентификатор модели и отображаемое имя не могут быть пустыми",
      "Le nom du service, l'ID du modèle et le nom d'affichage ne peuvent pas être vides",
      "El nombre del servicio, el ID del modelo y el nombre para mostrar no pueden estar vacíos",
      "Il nome del servizio, l'ID del modello e il nome visualizzato non possono essere vuoti",
      "O nome do serviço, o ID DO MODELO e o nome de exibição não podem estar vazios",
      "서비스 이름,모델 아이디 및 표시 이름을 비울 수 없습니다"
    ],
    [
      "服务商不存在",
      "Service provider does not exist",
      "サービスプロバイダーが存在しません",
      "Dienstanbieter existiert nicht",
      "Поставщик услуг не существует",
      "Le fournisseur de services n'existe pas",
      "El proveedor de servicios no existe",
      "Il fornitore di servizi non esiste",
      "Prestador de serviços não existe",
      "서비스 공급자가 존재하지 않습니다."
    ],
    [
      "未命名会话",
      "Unnamed session",
      "名前のないセッション",
      "Unbenannte Sitzung",
      "Неназванный сеанс",
      "Session sans nom",
      "Sesión sin nombre",
      "Sessione senza nome",
      "Sessão sem nome",
      "이름 없는 세션"
    ],
    [
      "未完成",
      "Unfinished",
      "未完成",
      "Unfertig",
      "незаконченный",
      "Inachevé",
      "Inacabado",
      "Incompiuto",
      "Inacabado",
      "미완성"
    ],
    [
      "未找到 Aelunae-Code 文件夹，无法打包 CLI",
      "The Aelunae-Code folder was not found, and the CLI could not be packaged",
      "Aelunae-Codeフォルダが見つからず、CLIをパッケージ化できませんでした",
      "Der Ordner Aelunae-Code wurde nicht gefunden und die CLI konnte nicht gepackt werden",
      "Папка Aelunae-Code не была найдена, и интерфейс командной строки не удалось упаковать",
      "Le dossier Aelunae-Code est introuvable et l'interface de ligne de commande n'a pas pu être empaquetée",
      "No se encontró la carpeta Aelunae-Code y no se pudo empaquetar la CLI",
      "La cartella Aelunae-Code non è stata trovata e la CLI non può essere impacchettata",
      "A pasta Aelunae-Code não foi encontrada e a CLI não pôde ser empacotada",
      "이 패키지에는 디버깅 심볼이 들어 있습니다."
    ],
    [
      "未知应用命令",
      "Unknown application command",
      "不明なアプリケーションコマンド",
      "Unbekannter Anwendungsbefehl",
      "Неизвестная команда приложения",
      "Commande d'application inconnue",
      "Comando de aplicación desconocido",
      "Comando applicazione sconosciuto",
      "Comando de Aplicação desconhecido",
      "알 수없는 응용 프로그램 명령"
    ],
    [
      "未知撤销操作",
      "Unknown undo operation",
      "不明な元に戻す操作",
      "Unbekannter Rückgängig-Vorgang",
      "Неизвестная операция отмены",
      "Opération d'annulation inconnue",
      "Operación de deshacer desconocida",
      "Operazione di annullamento sconosciuta",
      "Operação de desfazer desconhecida",
      "알 수 없는 실행 취소 작업"
    ],
    [
      "未知文件操作",
      "Unknown file operation",
      "不明なファイル操作",
      "Unbekannter Dateivorgang",
      "Неизвестная операция с файлом",
      "Opération de fichier inconnue",
      "Operación de archivo desconocida",
      "Operazione di file sconosciuta",
      "Operação de ficheiro desconhecido",
      "알 수 없는 파일 작업"
    ],
    [
      "未知重置方式",
      "Unknown reset method",
      "不明なリセット方法",
      "Unbekannte Reset-Methode",
      "Неизвестный метод сброса",
      "Méthode de réinitialisation inconnue",
      "Método de reinicio desconocido",
      "Metodo di reset sconosciuto",
      "Método de reposição desconhecido",
      "알 수없는 재설정 방법"
    ],
    [
      "未绑定项目",
      "Unbound items",
      "バインドされていないアイテム",
      "Ungebundene Artikel",
      "Несвязанные элементы",
      "Éléments non consolidés",
      "Artículos sin consolidar",
      "Elementi non legati",
      "Elementos não consolidados",
      "바인딩되지 않은 항목"
    ],
    [
      "本地引擎",
      "Local engine",
      "ローカルエンジン",
      "Lokaler Motor",
      "Локальный двигатель",
      "Moteur local",
      "Motor local",
      "Motore locale",
      "Motor Local",
      "로컬 엔진"
    ],
    [
      "机器人需要读取消息内容、查看频道、读取历史记录和发送消息权限。首次连接不会执行旧消息。",
      "The robot needs to read the content of the message, view the channel, read the history, and send the message permission.The first connection will not execute the old message.",
      "ロボットは、メッセージの内容を読み取り、チャネルを表示し、履歴を読み取り、メッセージ許可を送信する必要があります。最初の接続は古いメッセージを実行しません。",
      "Der Roboter muss den Inhalt der Nachricht lesen, den Kanal anzeigen, den Verlauf lesen und die Nachrichtenberechtigung senden.Die erste Verbindung führt die alte Nachricht nicht aus.",
      "Роботу необходимо прочитать содержание сообщения, просмотреть канал, ознакомиться с историей и отправить разрешение на отправку сообщения.При первом подключении старое сообщение не будет выполнено.",
      "Le robot doit lire le contenu du message, afficher la chaîne, lire l'historique et envoyer l'autorisation de message.La première connexion n'exécutera pas l'ancien message.",
      "El robot necesita leer el contenido del mensaje, ver el canal, leer el historial y enviar el permiso del mensaje.La primera conexión no ejecutará el mensaje anterior.",
      "Il robot deve leggere il contenuto del messaggio, visualizzare il canale, leggere la cronologia e inviare il permesso del messaggio.La prima connessione non eseguirà il vecchio messaggio.",
      "O robô precisa ler o conteúdo da mensagem, visualizar o canal, ler o histórico e enviar a permissão da mensagem.A primeira conexão não executará a mensagem antiga.",
      "로봇은 메시지의 내용을 읽고,채널을 보고,기록을 읽고,메시지 권한을 보내야 합니다.첫 번째 연결은 이전 메시지를 실행하지 않습니다."
    ],
    [
      "来自用户原文",
      "From the user's original text",
      "ユーザーの元のテキストから",
      "Aus dem Originaltext des Benutzers",
      "Из оригинального текста пользователя",
      "À partir du texte original de l'utilisateur",
      "Del texto original del usuario",
      "Dal testo originale dell'utente",
      "Do texto original do utilizador",
      "사용자의 원본 텍스트에서"
    ],
    [
      "查看{2}",
      "View {2}",
      "{2}を見る",
      "Ansicht {2}",
      "Просмотр {2}",
      "Vue {2}",
      "Vista {2}",
      "Vedi {2}",
      "Ver {2}",
      "조회 {2}"
    ],
    [
      "查看和管理可用扩展",
      "View and manage available extensions",
      "利用可能な拡張機能の表示と管理",
      "Verfügbare Erweiterungen anzeigen und verwalten",
      "Просмотр доступных расширений и управление ими",
      "Afficher et gérer les extensions disponibles",
      "Ver y administrar extensiones disponibles",
      "Visualizzare e gestire le estensioni disponibili",
      "Visualizar e gerir extensões disponíveis",
      "사용 가능한 확장 프로그램 보기 및 관리"
    ],
    [
      "查看对话",
      "View conversation",
      "会話を見る",
      "Konversation anzeigen",
      "Просмотр беседы",
      "Voir la conversation",
      "Ver conversación",
      "Visualizza conversazione",
      "Ver conversa",
      "대화 보기"
    ],
    [
      "查看已保存的记忆",
      "View saved memories",
      "保存された思い出を見る",
      "Gespeicherte Erinnerungen anzeigen",
      "Просмотр сохраненных воспоминаний",
      "Afficher les souvenirs enregistrés",
      "Ver recuerdos guardados",
      "Visualizza i ricordi salvati",
      "Ver memórias guardadas",
      "저장된 추억 보기"
    ],
    [
      "查看文档",
      "View documentation",
      "ドキュメントを見る",
      "Dokumentation anzeigen",
      "Просмотр документации",
      "Voir la documentation",
      "Ver documentación",
      "Visualizza documentazione",
      "Ver documentação",
      "문서 보기"
    ],
    [
      "查看详细分解",
      "View detailed breakdown",
      "詳細な内訳を見る",
      "Detaillierte Aufschlüsselung anzeigen",
      "Просмотр подробной разбивки",
      "Voir la ventilation détaillée",
      "Ver desglose detallado",
      "Visualizza la ripartizione dettagliata",
      "Ver desagregação detalhada",
      "상세 분석 보기"
    ],
    [
      "查看键盘操作与调用方式",
      "View keyboard operations and call methods",
      "キーボード操作と呼び出しメソッドの表示",
      "Anzeigen von Tastaturoperationen und Aufrufmethoden",
      "Просмотр операций с клавиатурой и методов вызова",
      "Afficher les opérations au clavier et les méthodes d'appel",
      "Ver operaciones de teclado y métodos de llamada",
      "Visualizza le operazioni della tastiera e i metodi di chiamata",
      "Exibir operações do teclado e métodos de chamada",
      "키보드 작업 및 호출 메서드 보기"
    ],
    [
      "标题（可留空）",
      "Title (can be left blank)",
      "タイトル（空白のままにすることができます）",
      "Titel (kann leer gelassen werden)",
      "Название (можно оставить пустым)",
      "Titre (peut être laissé vide)",
      "Título (se puede dejar en blanco)",
      "Titolo (può essere lasciato vuoto)",
      "Título (pode ser deixado em branco)",
      "제목(비워 둘 수 있음)"
    ],
    [
      "桌面",
      "desktop",
      "デスクトップ",
      "Desktop",
      "настольный",
      "bureau",
      "escritorio",
      "desktop",
      "desktop",
      "데스크톱"
    ],
    [
      "桌面伙伴",
      "Desktop partner",
      "デスクトップパートナー",
      "Desktop-Partner",
      "Настольный партнер",
      "Partenaire de bureau",
      "Socio de escritorio",
      "Partner desktop",
      "Desktop partner",
      "데스크톱 파트너"
    ],
    [
      "桌面消息",
      "Desktop messaging",
      "デスクトップメッセージング",
      "Desktop-Nachrichten",
      "Обмен сообщениями на рабочем столе",
      "Messagerie de bureau",
      "Mensajería de escritorio",
      "Messaggistica desktop",
      "Mensagens Desktop",
      "데스크톱 메시징"
    ],
    [
      "桥接协议",
      "Bridging protocol",
      "ブリッジングプロトコル",
      "Überbrückungsprotokoll",
      "Соединительный протокол",
      "Protocole de pontage",
      "Protocolo puente",
      "Protocollo bridging",
      "Protocolo de transição",
      "브리지 프로토콜"
    ],
    [
      "桥接服务地址",
      "Bridge service address",
      "ブリッジサービスアドレス",
      "Adresse des Brückendienstes",
      "Адрес службы Bridge",
      "Adresse du service de pont",
      "Dirección de servicio del puente",
      "Indirizzo del servizio Bridge",
      "Endereço de serviço de Ponte",
      "브리지 서비스 주소"
    ],
    [
      "桥接服务需实现 GET /events 和 POST /reply，协议详见项目 docs/message-channels.md。",
      "The bridging service needs to implement GET/events and POST/reply. For the protocol, please refer to the project documents/message-channels.md for details.",
      "ブリッジサービスはGET/eventsとPOST/replyを実装する必要があります。 プロトコルの詳細については、プロジェクトdocuments/message-channels.mdを参照してください。",
      "Der Überbrückungsdienst muss GET / events und POST / reply implementieren. Das Protokoll finden Sie in den Projektdokumenten/message-channels.md für Details.",
      "Службе связи необходимо реализовать функции GET/events и POST/reply. Для получения подробной информации о протоколе, пожалуйста, обратитесь к проектным документам/message-channels.md.",
      "Le service de pontage doit implémenter GET / events et POST / reply. Pour le protocole, veuillez vous référer aux documents du projet / message-channels. md pour plus de détails.",
      "El servicio puente necesita implementar GET / events y POST / reply. Para conocer el protocolo, consulte los documentos del proyecto / message-channels. md para obtener más detalles.",
      "Il servizio di bridging deve implementare GET / events e POST/reply. Per il protocollo, fare riferimento ai documenti di progetto/message-channels.md per i dettagli.",
      "O serviço de ponte tem de implementar GET/events E POST/reply. Para o protocolo, consulte os documentos do projecto / message-channels. md para mais informações.",
      "브리징 서비스는 가져 오기/이벤트 및 게시/회신을 구현해야합니다. 프로토콜에 대한 자세한 내용은 프로젝트 문서/메시지 채널을 참조하십시오."
    ],
    [
      "检查文档工具",
      "Check document tool",
      "チェック文書ツール",
      "Dokumententool prüfen",
      "Инструмент проверки документов",
      "Outil de vérification du document",
      "Herramienta Comprobar documento",
      "Controlla strumento documento",
      "Ferramenta de verificação de documentos",
      "문서 도구 확인"
    ],
    [
      "模型不可用",
      "Model not available",
      "モデルは使用できません",
      "Modell nicht verfügbar",
      "Модель недоступна",
      "Modèle non disponible",
      "Modelo no disponible",
      "Modello non disponibile",
      "Modelo não disponível",
      "모델을 사용할 수 없음"
    ],
    [
      "模型已保存",
      "The model has been saved",
      "モデルが保存されました",
      "Das Modell wurde gespeichert",
      "Модель была сохранена",
      "Le modèle a été enregistré",
      "El modelo ha sido guardado",
      "Il modello è stato salvato",
      "O modelo foi salvo",
      "모델이 저장되었습니다"
    ],
    [
      "模型窗口",
      "Model window",
      "モデルウィンドウ",
      "Modellfenster",
      "Окно модели",
      "Fenêtre de modèle",
      "Ventana de modelo",
      "Finestra modello",
      "Janela do modelo",
      "모델 창"
    ],
    [
      "正在思考",
      "Thinking",
      "考えること",
      "Denken",
      "Размышляющий",
      "Penser",
      "Pensando",
      "Pensiero",
      "Pensamento",
      "생각"
    ],
    [
      "正在恢复对话，请稍候",
      "The conversation is resuming, please wait",
      "会話が再開しています、お待ちください",
      "Das Gespräch wird fortgesetzt, bitte warten",
      "Разговор возобновляется, пожалуйста, подождите",
      "La conversation reprend, veuillez patienter",
      "La conversación se reanuda, por favor espere",
      "La conversazione sta riprendendo, attendere prego",
      "A conversa está recomeçando, por favor aguarde",
      "대화가 다시 시작됩니다."
    ],
    [
      "正在检测…",
      "Testing…",
      "テスト…",
      "Test…",
      "Тестирование…",
      "Essais…",
      "Pruebas…",
      "Test…",
      "Ensaio…",
      "테스트…"
    ],
    [
      "正在读取…",
      "Reading…",
      "読書…",
      "Lesung…",
      "Чтение…",
      "Lecture…",
      "Lectura…",
      "Lettura…",
      "Leitura…",
      "읽기…"
    ],
    [
      "正在读取扩展…",
      "Reading extension…",
      "読書延長…",
      "Leseerweiterung…",
      "Расширение для чтения…",
      "Extension de lecture…",
      "Extensión de lectura…",
      "Estensione di lettura…",
      "Extensão de leitura…",
      "읽기 확장…"
    ],
    [
      "正在调用 ·",
      "Calling ·",
      "呼び出し ·",
      "Aufruf ·",
      "Зовущий ·",
      "Appel ·",
      "Llamando ·",
      "Chiamata ·",
      "Chamada ·",
      "전화 ·"
    ],
    [
      "正在连接",
      "Connecting",
      "接続",
      "Verbindungstür",
      "Связывающий",
      "Connexion",
      "Conectando",
      "Collegamento",
      "Ligação",
      "연결"
    ],
    [
      "此工具不在定时任务中提供",
      "This tool is not provided in scheduled tasks",
      "このツールは、スケジュールされたタスクでは提供されていません",
      "Dieses Tool wird in geplanten Aufgaben nicht bereitgestellt",
      "Этот инструмент не предусмотрен в запланированных задачах",
      "Cet outil n'est pas fourni dans les tâches planifiées",
      "Esta herramienta no se proporciona en tareas programadas",
      "Questo strumento non viene fornito nelle attività pianificate",
      "Esta ferramenta não é fornecida em tarefas agendadas",
      "예약된 작업에서는 이 도구가 제공되지 않습니다"
    ],
    [
      "此工具不在消息渠道中提供",
      "This tool is not available in the message channel",
      "このツールは、メッセージチャネルでは使用できません",
      "Dieses Tool ist im Nachrichtenkanal nicht verfügbar",
      "Этот инструмент недоступен в канале сообщений",
      "Cet outil n'est pas disponible dans le canal de messagerie",
      "Esta herramienta no está disponible en el canal de mensajes",
      "Questo strumento non è disponibile nel canale dei messaggi",
      "Esta ferramenta não está disponível no canal de mensagens",
      "이 도구는 메시지 채널에서 사용할 수 없습니다"
    ],
    [
      "此文件类型可能被系统当作程序运行：",
      "This file type may be run as a program by the system：",
      "このファイルタイプは、システムによってプログラムとして実行される可能性があります：",
      "Dieser Dateityp kann vom System als Programm ausgeführt werden：",
      "Этот тип файлов может быть запущен системой как программа：",
      "Ce type de fichier peut être exécuté en tant que programme par le système：",
      "Este tipo de archivo puede ser ejecutado como un programa por el sistema：",
      "Questo tipo di file può essere eseguito come programma dal sistema：",
      "Este tipo de ficheiro pode ser executado como um programa pelo sistema：",
      "이 파일 형식은 시스템에서 프로그램으로 실행할 수 있습니다："
    ],
    [
      "此模式请使用独立记忆库",
      "Please use a separate memory bank for this mode",
      "このモードには別のメモリバンクを使用してください",
      "Bitte verwenden Sie für diesen Modus eine separate Speicherbank",
      "Пожалуйста, используйте отдельный блок памяти для этого режима",
      "Veuillez utiliser une banque de mémoire séparée pour ce mode",
      "Utilice un banco de memoria separado para este modo",
      "Si prega di utilizzare un banco di memoria separato per questa modalità",
      "Utilize um banco de memória separado para este modo",
      "이 모드에는 별도의 메모리 뱅크를 사용하십시오"
    ],
    [
      "此请求已结束",
      "This request has ended",
      "この要求は終了しました",
      "Diese Anfrage ist beendet",
      "Этот запрос завершен",
      "Cette demande est terminée",
      "Esta solicitud ha finalizado",
      "Questa richiesta è terminata",
      "Este pedido terminou",
      "이 요청이 종료되었습니다"
    ],
    [
      "每天固定时间",
      "Fixed time every day",
      "毎日決まった時間",
      "Feste Zeit jeden Tag",
      "Фиксированное время каждый день",
      "Heure fixe tous les jours",
      "Hora fija todos los días",
      "Orario fisso ogni giorno",
      "Hora fixa todos os dias",
      "고정 시간 매일"
    ],
    [
      "每条消息最多 4 张图片",
      "Up to 4 pictures per message",
      "メッセージごとに最大4枚の写真",
      "Bis zu 4 Bilder pro Nachricht",
      "До 4 изображений в сообщении",
      "Jusqu'à 4 photos par message",
      "Hasta 4 imágenes por mensaje",
      "Fino a 4 immagini per messaggio",
      "Até 4 imagens por mensagem",
      "메시지 당 최대 4 장의 사진"
    ],
    [
      "每条消息最多 8 个附件，其中图片最多 4 张",
      "Each message has a maximum of 8 attachments, including a maximum of 4 pictures",
      "各メッセージには、最大8つの添付ファイルがあり、最大4つの写真が含まれます",
      "Jede Nachricht hat maximal 8 Anhänge, darunter maximal 4 Bilder",
      "Каждое сообщение содержит не более 8 вложений, включая не более 4 фотографий",
      "Chaque message a un maximum de 8 pièces jointes, dont un maximum de 4 images",
      "Cada mensaje tiene un máximo de 8 archivos adjuntos, incluyendo un máximo de 4 imágenes",
      "Ogni messaggio ha un massimo di 8 allegati, tra cui un massimo di 4 immagini",
      "Cada mensagem tem um máximo de 8 anexos, incluindo um máximo de 4 imagens",
      "각 메시지에는 최대 4 장의 사진을 포함하여 최대 8 개의 첨부 파일이 있습니다"
    ],
    [
      "没有匹配的 MCP 服务",
      "No matching MCP service",
      "一致するMCPサービスなし",
      "Kein passender MCP-Dienst",
      "Нет соответствующей службы MCP",
      "Pas de service MCP correspondant",
      "No hay servicio MCP coincidente",
      "Nessun servizio MCP corrispondente",
      "Nenhum serviço MCP correspondente",
      "일치하는 서비스 없음"
    ],
    [
      "没有匹配的会话",
      "No matching session",
      "一致するセッションがありません",
      "Keine passende Sitzung",
      "Нет соответствующего сеанса",
      "Aucune session correspondante",
      "Sin sesión coincidente",
      "Nessuna sessione di corrispondenza",
      "Nenhuma sessão correspondente",
      "일치하는 세션 없음"
    ],
    [
      "没有匹配的扩展",
      "No matching extension",
      "一致する拡張子はありません",
      "Keine passende Erweiterung",
      "Нет соответствующего расширения",
      "Aucune extension correspondante",
      "Sin extensión coincidente",
      "Nessuna estensione corrispondente",
      "Nenhuma extensão correspondente",
      "일치하는 확장자 없음"
    ],
    [
      "没有匹配的指令",
      "No matching instruction",
      "一致する命令がありません",
      "Keine passende Anweisung",
      "Нет соответствующей инструкции",
      "Aucune instruction correspondante",
      "Sin instrucción coincidente",
      "Nessuna istruzione corrispondente",
      "Nenhuma instrução correspondente",
      "일치하는 명령 없음"
    ],
    [
      "没有匹配的窗口，试试其他名称。",
      "There is no matching window, try another name.",
      "一致するウィンドウがない場合は、別の名前を試してください。",
      "Es gibt kein passendes Fenster, versuchen Sie es mit einem anderen Namen.",
      "Подходящего окна нет, попробуйте использовать другое имя.",
      "Il n'y a pas de fenêtre correspondante, essayez un autre nom.",
      "No hay una ventana coincidente, pruebe con otro nombre.",
      "Non c'è una finestra corrispondente, prova un altro nome.",
      "Não há janela correspondente, tente outro nome.",
      "일치하는 창이 없으며 다른 이름을 시도하십시오."
    ],
    [
      "没有匹配项",
      "No match",
      "一致しない",
      "Keine Übereinstimmung",
      "Совпадений нет",
      "Pas de correspondance",
      "Sin partido",
      "Nessuna corrispondenza",
      "Sem correspondência",
      "일치하지 않습니다"
    ],
    [
      "没有可恢复的对话",
      "No recoverable conversation",
      "回復可能な会話はありません",
      "Keine wiederherstellbare Konversation",
      "Разговор, который невозможно восстановить",
      "Aucune conversation récupérable",
      "Sin conversación recuperable",
      "Nessuna conversazione recuperabile",
      "Nenhuma conversa recuperável",
      "복구 가능한 대화 없음"
    ],
    [
      "没有可截图的窗口",
      "There is no window to take screenshots",
      "スクリーンショットを撮るウィンドウはありません",
      "Es gibt kein Fenster zum Aufnehmen von Screenshots",
      "Здесь нет окна для создания скриншотов",
      "Il n'y a pas de fenêtre pour prendre des captures d'écran",
      "No hay ventana para tomar capturas de pantalla.",
      "Non c'è nessuna finestra per prendere screenshot",
      "Não há nenhuma janela para tirar screenshots",
      "스크린샷을 찍을 수 있는 창이 없습니다."
    ],
    [
      "没有可清除的记忆文件",
      "No erasable memory files",
      "消去可能なメモリファイルはありません",
      "Keine löschbaren Speicherdateien",
      "Нет стираемых файлов в памяти",
      "Pas de fichiers mémoire effaçables",
      "Sin archivos de memoria borrables",
      "Nessun file di memoria cancellabile",
      "Sem ficheiros de memória apagáveis",
      "지울 수있는 메모리 파일 없음"
    ],
    [
      "没有正在执行的会话",
      "No session in progress",
      "進行中のセッションがありません",
      "Keine Sitzung läuft",
      "Сессия не ведется",
      "Aucune session en cours",
      "No hay sesión en curso",
      "Nessuna sessione in corso",
      "Nenhuma sessão em curso",
      "진행 중인 세션 없음"
    ],
    [
      "消息未发送",
      "Message not sent",
      "メッセージが送信されません",
      "Nachricht nicht gesendet",
      "Сообщение не отправлено",
      "Message non envoyé",
      "Mensaje no enviado",
      "Messaggio non inviato",
      "Mensagem não enviada",
      "메시지가 전송되지 않음"
    ],
    [
      "添加到消息",
      "Add to message",
      "メッセージに追加",
      "Zur Nachricht hinzufügen",
      "Добавить в сообщение",
      "Ajouter au message",
      "Añadir al mensaje",
      "Aggiungi al messaggio",
      "Adicionar à mensagem",
      "메시지에 추가"
    ],
    [
      "添加消息渠道",
      "Add a message channel",
      "メッセージチャネルの追加",
      "Nachrichtenkanal hinzufügen",
      "Добавление канала обмена сообщениями",
      "Ajouter un canal de message",
      "Agregar un canal de mensajes",
      "Aggiungere un canale di messaggi",
      "Adicionar um canal de mensagens",
      "메시지 채널 추가"
    ],
    [
      "添加项目",
      "Add item",
      "項目の追加",
      "Artikel hinzufügen",
      "Добавить элемент",
      "Ajouter un article",
      "Añadir artículo",
      "Aggiungi elemento",
      "Adicionar item",
      "항목 추가"
    ],
    [
      "清空对话",
      "Clear the conversation",
      "会話をクリアする",
      "Löschen Sie das Gespräch",
      "Завершите разговор",
      "Effacer la conversation",
      "Despeja la conversación",
      "Cancella la conversazione",
      "Limpar a conversa",
      "대화 지우기"
    ],
    [
      "清空对话？",
      "Empty the conversation?",
      "会話を空にしますか？",
      "Das Gespräch leeren?",
      "Пустой разговор?",
      "Vider la conversation?",
      "¿Vaciar la conversación?",
      "Svuotare la conversazione?",
      "Esvaziar a conversa?",
      "대화를 비워?"
    ],
    [
      "清除",
      "clear",
      "クリア",
      "klar",
      "очистить",
      "clair",
      "claro",
      "chiaro",
      "limpar",
      "클리어"
    ],
    [
      "点击{7}",
      "Click {7}",
      "クリック{7}",
      "Klicken Sie auf {7}",
      "Нажмите {7}",
      "Cliquez sur {7}",
      "Haga clic en {7}",
      "Clicca {7}",
      "Clique em {7}",
      "클릭 {7}"
    ],
    [
      "版本 0.2.0",
      "Version 0.2.0",
      "バージョン0.2.0",
      "Ausführung 0.2.0",
      "Версия 0.2.0",
      "Version 0.2.0 Mise à jour",
      "Versión 0.2.0",
      "Versione 0.2.0",
      "Versão 0.2.0",
      "버전 0.2.0"
    ],
    [
      "环境与上下文",
      "Environment and context",
      "環境とコンテキスト",
      "Umwelt und Kontext",
      "Окружающая среда и контекст",
      "Environnement et contexte",
      "Entorno y contexto",
      "Ambiente e contesto",
      "Ambiente e contexto",
      "환경 및 컨텍스트"
    ],
    [
      "用一句或几句话描述你希望 AI 长期遵守的做法",
      "Describe in one sentence or a few sentences the practices you want AI to abide by for a long time",
      "AIが長い間遵守したい慣行を一つの文またはいくつかの文で記述します",
      "Beschreibe in einem Satz oder ein paar Sätzen die Praktiken, an die sich die KI lange halten soll",
      "Опишите в одном или нескольких предложениях методы, которых, по вашему мнению, должен придерживаться искусственный интеллект в течение длительного времени",
      "Décrivez en une phrase ou quelques phrases les pratiques que vous souhaitez que l'IA respecte pendant longtemps",
      "Describa en una oración o en algunas oraciones las prácticas que desea que la IA cumpla durante mucho tiempo.",
      "Descrivi in una frase o in poche frasi le pratiche che vuoi che l'IA rispetti per molto tempo",
      "Descreva em uma frase ou algumas frases as práticas que você deseja que a IA cumpra por muito tempo",
      "인공지능이 오랫동안 지켜야 할 관행을 한 문장 또는 몇 문장으로 설명하십시오."
    ],
    [
      "用户",
      "user",
      "ユーザー",
      "Benutzer",
      "пользователь",
      "utilisateur",
      "usuario",
      "utente",
      "utilizador",
      "사용자"
    ],
    [
      "用户未批准此操作，请勿绕过。",
      "The user has not approved this operation, please do not bypass it.",
      "ユーザーがこの操作を承認していないため、バイパスしないでください。",
      "Der Benutzer hat diesen Vorgang nicht genehmigt.bitte umgehen Sie ihn nicht.",
      "Пользователь не одобрил эту операцию, пожалуйста, не обходите ее стороной.",
      "L'utilisateur n'a pas approuvé cette opération, merci de ne pas la contourner.",
      "El usuario no ha aprobado esta operación, por favor no la omita.",
      "L'utente non ha approvato questa operazione, si prega di non bypassarlo.",
      "O utilizador não aprovou esta operação, por favor não a ignore.",
      "사용자가 이 작업을 승인하지 않았으므로 우회하지 마십시오."
    ],
    [
      "执行", "Ran for", "実行時間", "Laufzeit", "Время выполнения", "Durée d’exécution", "Duración", "Durata", "Duração", "실행 시간"
    ],
    [
      "执行了", "Ran for", "実行時間", "Laufzeit", "Время выполнения", "Durée d’exécution", "Duración", "Durata", "Duração", "실행 시간"
    ],
    [
      "用时",
      "Time",
      "時間",
      "Zeit",
      "Время",
      "Temps",
      "Tiempo",
      "Tempo",
      "Tempo",
      "시간"
    ],
    [
      "留空保持原令牌",
      "Leave blank to keep the original token",
      "元のトークンを保持するには空白のままにします",
      "Lassen Sie das Feld leer, um das Original-Token zu behalten",
      "Оставьте поле пустым, чтобы сохранить исходный токен",
      "Laissez vide pour conserver le jeton d'origine",
      "Deje en blanco para conservar el token original",
      "Lasciare vuoto per mantenere il token originale",
      "Deixe em branco para manter o token original",
      "원래 토큰을 유지하려면 비워 둡니다"
    ],
    [
      "目标窗口",
      "Target window",
      "ターゲットウィンドウ",
      "Zielfenster",
      "Целевое окно",
      "Fenêtre cible",
      "Ventana de destino",
      "Finestra di destinazione",
      "Janela de destino",
      "대상 창"
    ],
    [
      "目标窗口已关闭或无法截图，请刷新窗口列表",
      "The target window is closed or the screenshot cannot be taken, please refresh the window list",
      "ターゲットウィンドウが閉じているか、スクリーンショットを撮ることができません、ウィンドウリストを更新してください",
      "Das Zielfenster ist geschlossen oder der Screenshot kann nicht aufgenommen werden, bitte aktualisieren Sie die Fensterliste",
      "Целевое окно закрыто или невозможно сделать снимок экрана, пожалуйста, обновите список окон",
      "La fenêtre cible est fermée ou la capture d'écran ne peut pas être prise, veuillez actualiser la liste des fenêtres",
      "La ventana de destino está cerrada o no se puede tomar la captura de pantalla, actualice la lista de ventanas",
      "La finestra di destinazione è chiusa o lo screenshot non può essere preso, si prega di aggiornare l'elenco delle finestre",
      "A janela de destino está fechada ou a captura de tela não pode ser tirada, atualize a lista de janelas",
      "대상 창이 닫히거나 스크린샷을 찍을 수 없습니다."
    ],
    [
      "目标窗口截图",
      "Screenshot of the target window",
      "ターゲットウィンドウのスクリーンショット",
      "Screenshot des Zielfensters",
      "Снимок экрана целевого окна",
      "Capture d'écran de la fenêtre cible",
      "Captura de pantalla de la ventana de destino",
      "Schermata della finestra di destinazione",
      "Captura de ecrã da janela de destino",
      "대상 창의 스크린샷"
    ],
    [
      "确认",
      "confirm",
      "確認",
      "bestätigen",
      "подтверждать",
      "confirmer",
      "confirmar",
      "confermare",
      "confirmar",
      "확인"
    ],
    [
      "确认删除",
      "Confirm deletion",
      "削除の確認",
      "Löschung bestätigen",
      "Подтвердите удаление",
      "Confirmer la suppression",
      "Confirme la eliminación",
      "Conferma eliminazione",
      "Confirmar eliminação",
      "삭제 확인"
    ],
    [
      "确认移除",
      "Confirm removal",
      "削除の確認",
      "Entfernung bestätigen",
      "Подтвердите удаление",
      "Confirmer la suppression",
      "Confirme la eliminación",
      "Conferma rimozione",
      "Confirmar remoção",
      "제거 확인"
    ],
    [
      "磁盘文件已删除 · 草稿保留",
      "Disk file deleted · draft retained",
      "削除されたディスクファイル·下書きは保持されます",
      "Datenträgerdatei gelöscht * Entwurf beibehalten",
      "Файл на диске удален · черновик сохранен",
      "Fichier disque supprimé * brouillon conservé",
      "Archivo de disco eliminado * borrador retenido",
      "File disco eliminato * bozza mantenuta",
      "Arquivo de disco excluído * rascunho retido",
      "디스크 파일 삭제*임시 보관"
    ],
    [
      "离开后将丢弃当前修改。",
      "The current modification will be discarded after leaving.",
      "現在の変更は、退出後に破棄されます。",
      "Die aktuelle Änderung wird nach dem Verlassen verworfen.",
      "Текущая модификация будет отменена после выхода.",
      "La modification en cours sera supprimée après votre départ.",
      "La modificación actual se descartará después de salir.",
      "La modifica corrente verrà scartata dopo la partenza.",
      "A modificação actual será rejeitada após a sua saída.",
      "현재 수정은 떠난 후에 폐기됩니다."
    ],
    [
      "秒",
      "seconds",
      "秒",
      "Sekundenschnelle",
      "секунда",
      "secondes",
      "segundos",
      "secondo",
      "segundos",
      "초"
    ],
    [
      "移除",
      "remove",
      "削除",
      "entfernen",
      "извлечь",
      "supprimer",
      "eliminar",
      "rimuovere",
      "remover",
      "제거"
    ],
    [
      "移除消息渠道",
      "Remove message channel",
      "メッセージチャネルの削除",
      "Nachrichtenkanal entfernen",
      "Удалить канал обмена сообщениями",
      "Supprimer le canal de message",
      "Eliminar canal de mensajes",
      "Rimuovi canale messaggi",
      "Remover canal de mensagens",
      "메시지 채널 제거"
    ],
    [
      "移除附件",
      "Remove attachment",
      "添付ファイルを削除する",
      "Anhang entfernen",
      "Удалить насадку",
      "Supprimer la pièce jointe",
      "Retire el archivo adjunto",
      "Rimuovi allegato",
      "Remover o acessório",
      "첨부 파일 제거"
    ],
    [
      "程序记忆读取失败：",
      "Program memory reading failed：",
      "プログラムメモリの読み取りに失敗しました：",
      "Programmspeicherlesung fehlgeschlagen：",
      "Ошибка чтения из памяти программы：",
      "Échec de la lecture de la mémoire du programme：",
      "Error en la lectura de la memoria del programa：",
      "Lettura della memoria del programma non riuscita：",
      "Falha na leitura da memória do programa：",
      "프로그램 메모리 읽기 실패："
    ],
    [
      "窗口读取失败：",
      "Window reading failed：",
      "ウィンドウの読み取りに失敗しました：",
      "Fensterlesung fehlgeschlagen：",
      "Не удалось прочитать окно：",
      "Échec de la lecture de la fenêtre：",
      "Error en la lectura de la ventana：",
      "Lettura finestra non riuscita：",
      "Falha na leitura da janela：",
      "창 읽기 실패："
    ],
    [
      "立即运行",
      "Run now",
      "今すぐ実行",
      "Jetzt ausführen",
      "Беги сейчас же",
      "Cours maintenant",
      "Corre ahora",
      "Corri ora",
      "Corra agora",
      "지금 실행"
    ],
    [
      "第 {0} 轮 ·",
      "Round {0} ·",
      "ラウンド{0} ·",
      "Rund {0} ·",
      "Раунд {0} ·",
      "Rond {0} ·",
      "Ronda {0} ·",
      "Giro {0} ·",
      "Ronda {0} ·",
      "라운드 {0} ·"
    ],
    [
      "第 {0} 页",
      "Page {0}",
      "{0}ページ",
      "Seite {0}",
      "Страница {0}",
      "Page {0}",
      "Página {0}",
      "Pagina {0}",
      "Página {0}",
      "페이지 {0}"
    ],
    [
      "等待你的回答",
      "Waiting for your answer",
      "あなたの答えを待っている",
      "Warten auf Ihre Antwort",
      "Жду вашего ответа",
      "En attente de votre réponse",
      "Esperando tu respuesta",
      "Aspettando la tua risposta",
      "Aguardando sua resposta",
      "당신의 대답을 기다리고 있습니다"
    ],
    [
      "等待回答",
      "Waiting for an answer",
      "答えを待っている",
      "Warten auf eine Antwort",
      "Жду ответа",
      "En attente d'une réponse",
      "Esperando una respuesta",
      "In attesa di una risposta",
      "À espera de uma resposta",
      "대답을 기다리는 중"
    ],
    [
      "等待审批",
      "Waiting for approval",
      "承認待ち",
      "Warten auf Genehmigung",
      "Ожидание одобрения",
      "En attente d'approbation",
      "Esperando aprobación",
      "In attesa di approvazione",
      "Aguardando aprovação",
      "승인 대기 중"
    ],
    [
      "等待审批 ·",
      "Waiting for approval ·",
      "承認待ち ·",
      "Warten auf Genehmigung ·",
      "Ожидание одобрения ·",
      "En attente d'approbation ·",
      "Esperando aprobación ·",
      "In attesa di approvazione ·",
      "Aguardando aprovação ·",
      "승인 대기 중 ·"
    ],
    [
      "系统加密服务不可用",
      "System encryption service is not available",
      "システム暗号化サービスは利用できません",
      "Systemverschlüsselungsdienst ist nicht verfügbar",
      "Служба системного шифрования недоступна",
      "Le service de chiffrement du système n'est pas disponible",
      "El servicio de cifrado del sistema no está disponible",
      "Il servizio di crittografia di sistema non è disponibile",
      "O serviço de encriptação do sistema não está disponível",
      "시스템 암호화 서비스를 사용할 수 없습니다"
    ],
    [
      "系统加密服务不可用，无法保存 API Key",
      "The system encryption service is unavailable and the API Key cannot be saved",
      "システム暗号化サービスが使用できず、APIキーを保存できません",
      "Der Systemverschlüsselungsdienst ist nicht verfügbar und der API-Schlüssel kann nicht gespeichert werden",
      "Служба системного шифрования недоступна, и ключ API не может быть сохранен",
      "Le service de chiffrement du système n'est pas disponible et la clé API ne peut pas être enregistrée",
      "El servicio de cifrado del sistema no está disponible y la clave API no se puede guardar",
      "Il servizio di crittografia di sistema non è disponibile e la chiave API non può essere salvata",
      "O serviço de criptografia do sistema não está disponível e a chave da API não pode ser salva",
      "시스템 암호화 서비스를 사용할 수 없습니다."
    ],
    [
      "系统提示、工具与规则",
      "System tips, tools and rules",
      "システムのヒント、ツール、ルール",
      "Systemtipps, Tools und Regeln",
      "Системные советы, инструменты и правила",
      "Conseils, outils et règles du système",
      "Consejos, herramientas y reglas del sistema",
      "Suggerimenti di sistema, strumenti e regole",
      "Dicas, ferramentas e regras do sistema",
      "시스템 팁,도구 및 규칙"
    ],
    [
      "绑定项目文件夹后，这里会显示路径与共享文件",
      "After binding the project folder, the path and shared files will be displayed here",
      "プロジェクトフォルダをバインドした後、パスと共有ファイルがここに表示されます",
      "Nach dem Binden des Projektordners werden hier der Pfad und die freigegebenen Dateien angezeigt",
      "После привязки папки проекта здесь будет отображен путь к ней и общие файлы",
      "Après avoir lié le dossier du projet, le chemin et les fichiers partagés seront affichés ici",
      "Después de vincular la carpeta del proyecto, la ruta y los archivos compartidos se mostrarán aquí",
      "Dopo aver associato la cartella del progetto, il percorso e i file condivisi verranno visualizzati qui",
      "Depois de vincular a pasta do projeto, o caminho e os arquivos compartilhados serão exibidos aqui",
      "프로젝트 폴더를 바인딩하면 경로 및 공유 파일이 여기에 표시됩니다"
    ],
    [
      "结果",
      "result",
      "結果",
      "Ergebnis",
      "результат",
      "résultat",
      "resultado",
      "risultato",
      "resultado",
      "결과"
    ],
    [
      "绘制图表",
      "Draw a chart",
      "チャートを描く",
      "Zeichnen Sie ein Diagramm",
      "Нарисуйте диаграмму",
      "Dessiner un graphique",
      "Dibuja un gráfico",
      "Disegnare un grafico",
      "Desenhar um gráfico",
      "차트 그리기"
    ],
    [
      "继续编辑",
      "Continue editing",
      "編集を続ける",
      "Bearbeitung fortsetzen",
      "Продолжайте редактирование",
      "Continuer l'édition",
      "Continuar editando",
      "Continua a modificare",
      "Continuar a editar",
      "계속 편집"
    ],
    [
      "编辑 {0}",
      "Edit {0}",
      "編集{0}",
      "Bearbeiten {0}",
      "Редактировать {0}",
      "Modifier {0}",
      "Editar {0}",
      "Modifica {0}",
      "Editar {0}",
      "편집 {0}"
    ],
    [
      "编辑定时任务",
      "Edit scheduled tasks",
      "スケジュールされたタスクの編集",
      "Geplante Aufgaben bearbeiten",
      "Редактирование запланированных задач",
      "Modifier les tâches planifiées",
      "Editar tareas programadas",
      "Modifica attività pianificate",
      "Editar tarefas agendadas",
      "예약된 작업 편집"
    ],
    [
      "编辑模式",
      "Edit mode",
      "編集モード",
      "Bearbeitungsmodus",
      "Режим редактирования",
      "Mode édition",
      "Modo de edición",
      "Modalità modifica",
      "Modo de edição",
      "편집 모드"
    ],
    [
      "编辑模式 (Ctrl+Shift+E)",
      "Edit mode (Ctrl+Shift+E)",
      "編集モード（Ctrl+Shift+E）",
      "Bearbeitungsmodus (Strg+ Umschalt+E)",
      "Режим редактирования (Ctrl+Shift+E)",
      "Mode édition (Ctrl + Maj + E)",
      "Modo de edición (Ctrl + Mayús + E)",
      "Modalità di modifica (Ctrl + Maiusc+E)",
      "Modo de edição (Ctrl + Shift + E)",
      "편집 모드(클릭+시프트+이자형)"
    ],
    [
      "编辑模式 · 拖动上方编辑栏 · Ctrl+Shift+E 退出",
      "Edit mode · Drag the edit bar above · Ctrl+Shift+E to exit",
      "編集モード•上の編集バーをドラッグ•Ctrl+Shift+Eを押して終了します",
      "Bearbeitungsmodus * Ziehen Sie die Bearbeitungsleiste oben · Strg + Umschalt + E zum Beenden",
      "Режим редактирования · Перетащите панель редактирования выше · Ctrl+Shift+E для выхода",
      "Mode édition * Faites glisser la barre d'édition ci-dessus * Ctrl + Maj + E pour quitter",
      "Modo de edición * Arrastre la barra de edición de arriba * Ctrl + Mayús + E para salir",
      "Modalità di modifica · Trascinare la barra di modifica sopra * Ctrl + Maiusc+E per uscire",
      "Modo de edição * arraste a barra de edição acima · Ctrl + Shift + E para sair",
      "편집 모드·위의 편집 막대를 드래그합니다."
    ],
    [
      "编辑渠道",
      "Edit channel",
      "チャンネルの編集",
      "Kanal bearbeiten",
      "Редактировать канал",
      "Modifier la chaîne",
      "Editar canal",
      "Modifica canale",
      "Editar canal",
      "채널 편집"
    ],
    [
      "编辑设置已保存",
      "Edit settings have been saved",
      "編集設定が保存されました",
      "Bearbeitungseinstellungen wurden gespeichert",
      "Настройки редактирования были сохранены",
      "Les paramètres d'édition ont été enregistrés",
      "La configuración de edición se ha guardado",
      "Le impostazioni di modifica sono state salvate",
      "As definições de edição foram guardadas",
      "편집 설정이 저장되었습니다"
    ],
    [
      "网页壁纸",
      "Web wallpaper",
      "ウェブ壁紙",
      "Bildschirmhintergrund",
      "Веб-обои",
      "Fond d'écran web",
      "Fondo de pantalla web",
      "Carta da parati Web",
      "Papel de parede Web",
      "웹 배경 화면"
    ],
    [
      "聊天 / 频道 ID（Discord、Slack 必填）",
      "Chat/channel ID (required for Discord and Slack)",
      "チャット/チャンネルID（DiscordとSlackに必要）",
      "Chat- / Kanal-ID (erforderlich für Discord und Slack)",
      "Идентификатор чата/канала (требуется для Discord и Slack)",
      "Identifiant de chat/chaîne (requis pour Discord et Slack)",
      "ID de chat / canal (requerido para Discord y Slack)",
      "ID chat / canale (richiesto per Discord e Slack)",
      "ID do Chat / canal (necessário para Discord e Slack)",
      "채팅/채널 아이디(불화와 여유에 필요)"
    ],
    [
      "自动保存失败，请检查磁盘空间和目录权限",
      "Auto-save failed, please check disk space and directory permissions",
      "自動保存に失敗しました。ディスク容量とディレクトリのアクセス許可を確認してください。",
      "Automatisches Speichern fehlgeschlagen, bitte überprüfen Sie den Speicherplatz und die Verzeichnisberechtigungen",
      "Не удалось выполнить автоматическое сохранение, пожалуйста, проверьте место на диске и права доступа к каталогам",
      "L'enregistrement automatique a échoué, veuillez vérifier les autorisations d'espace disque et de répertoire",
      "Error de guardado automático, verifique el espacio en disco y los permisos del directorio",
      "Salvataggio automatico non riuscito, si prega di controllare lo spazio su disco e le autorizzazioni di directory",
      "Falha no salvamento automático, verifique as permissões de espaço em disco e diretório",
      "자동 저장 실패,디스크 공간 및 디렉토리 권한을 확인하십시오"
    ],
    [
      "自动压缩阈值（60%）",
      "Automatic compression threshold (60%)",
      "自動圧縮しきい値(60%)",
      "Automatischer Komprimierungsschwellenwert (60%)",
      "Автоматический порог сжатия (60%)",
      "Seuil de compression automatique (60%)",
      "Umbral de compresión automático (60%)",
      "Soglia di compressione automatica (60%)",
      "Limiar de compressão automático (60%)",
      "자동 압축 임계값(60%)"
    ],
    [
      "自动换行",
      "Wrap automatically",
      "自動的にラップ",
      "Automatisch umbrechen",
      "Автоматическое обертывание",
      "Envelopper automatiquement",
      "Envolver automáticamente",
      "Avvolgi automaticamente",
      "Embrulhar automaticamente",
      "자동 랩"
    ],
    [
      "补充回答",
      "Supplementary answer",
      "補足の答え",
      "Ergänzende Antwort",
      "Дополнительный ответ",
      "Réponse complémentaire",
      "Respuesta complementaria",
      "Risposta supplementare",
      "Resposta complementar",
      "보충 답변"
    ],
    [
      "表格",
      "form",
      "フォーム",
      "Form",
      "бланк",
      "forme",
      "formulario",
      "forma",
      "formulário",
      "양식"
    ],
    [
      "观察应用窗口与执行桌面任务",
      "Observe application windows and perform desktop tasks",
      "アプリケーションウィンドウの監視とデスクトップタスクの実行",
      "Anwendungsfenster beobachten und Desktop-Aufgaben ausführen",
      "Наблюдайте за окнами приложений и выполняйте задачи на рабочем столе",
      "Observez les fenêtres d'application et effectuez des tâches sur le bureau",
      "Observe las ventanas de las aplicaciones y realice tareas de escritorio",
      "Osservare le finestre delle applicazioni ed eseguire attività desktop",
      "Observe as janelas do aplicativo e execute tarefas da área de trabalho",
      "응용 프로그램 창 관찰 및 데스크톱 작업 수행"
    ],
    [
      "规则分类",
      "Rule classification",
      "ルールの分類",
      "Regelklassifizierung",
      "Классификация правил",
      "Classification des règles",
      "Clasificación de reglas",
      "Classificazione delle regole",
      "Classificação das regras",
      "규칙 분류"
    ],
    [
      "角色人格、头像与记忆",
      "Character personality, avatar and memory",
      "キャラクターの性格、アバター、記憶",
      "Charakterpersönlichkeit, Avatar und Gedächtnis",
      "Личность персонажа, его аватар и память",
      "Personnalité du personnage, avatar et mémoire",
      "Personalidad del personaje, avatar y memoria",
      "Personalità del personaggio, avatar e memoria",
      "Personalidade do personagem, avatar e memória",
      "캐릭터 성격,아바타 및 기억"
    ],
    [
      "角色名称需为 1 到 80 个字符",
      "The role name must be 1 to 80 characters",
      "ロール名は1～80文字である必要があります",
      "Der Rollenname muss aus 1 bis 80 Zeichen bestehen",
      "Имя роли должно содержать от 1 до 80 символов",
      "Le nom du rôle doit comporter de 1 à 80 caractères",
      "El nombre del rol debe tener de 1 a 80 caracteres",
      "Il nome del ruolo deve essere da 1 a 80 caratteri",
      "O nome da função deve ter de 1 a 80 caracteres",
      "역할 이름은 1~80 자 여야 합니다"
    ],
    [
      "计划",
      "plan",
      "プラン",
      "Plan",
      "план",
      "planifier",
      "planifica",
      "pianificare",
      "plano",
      "계획"
    ],
    [
      "计划类型",
      "Plan type",
      "プランタイプ",
      "Plantyp",
      "Тип плана",
      "Type de régime",
      "Tipo de plan",
      "Tipo di piano",
      "Tipo de plano",
      "계획 유형"
    ],
    [
      "记忆",
      "memory",
      "メモリ",
      "Speicher",
      "память",
      "mémoire",
      "memoria",
      "memoria",
      "memória",
      "메모리"
    ],
    [
      "记忆已被修改，请重试",
      "Memory has been modified, please try again",
      "メモリが変更されました、もう一度お試しください",
      "Der Speicher wurde geändert, bitte versuchen Sie es erneut",
      "Память была изменена, пожалуйста, повторите попытку",
      "La mémoire a été modifiée, veuillez réessayer",
      "La memoria ha sido modificada, inténtelo de nuevo",
      "La memoria è stata modificata, riprova",
      "A memória foi modificada, tente novamente",
      "메모리가 수정되었습니다,다시 시도하십시오"
    ],
    [
      "记忆最多 20000 字符",
      "Remember up to 20,000 characters",
      "最大20,000文字を記憶する",
      "Merken Sie sich bis zu 20.000 Zeichen",
      "Запоминание до 20 000 символов",
      "Mémorisez jusqu'à 20 000 caractères",
      "Recordar hasta 20.000 caracteres",
      "Ricorda fino a 20.000 caratteri",
      "Lembre-se de até 20.000 caracteres",
      "최대 20,000 자 기억"
    ],
    [
      "识别后自动发送",
      "Automatically sent after recognition",
      "認識の後で自動的に送られる",
      "Nach Erkennung automatisch gesendet",
      "Автоматически отправляется после распознавания",
      "Automatiquement envoyé après la reconnaissance",
      "Enviado automáticamente después del reconocimiento",
      "Inviato automaticamente dopo il riconoscimento",
      "Enviado automaticamente após o reconhecimento",
      "인식 후 자동으로 전송"
    ],
    [
      "该会话已有任务正在执行",
      "There are already tasks in progress for this session",
      "このセッションには既に進行中のタスクがあります",
      "Für diese Sitzung sind bereits Aufgaben in Bearbeitung",
      "Для этой сессии уже есть выполняемые задачи",
      "Il y a déjà des tâches en cours pour cette session",
      "Ya hay tareas en progreso para esta sesión",
      "Ci sono già attività in corso per questa sessione",
      "Já estão em curso tarefas para esta sessão",
      "이 세션에 대해 이미 진행 중인 작업이 있습니다"
    ],
    [
      "该会话正在处理任务，请稍后再试",
      "The session is processing tasks, please try again later",
      "セッションはタスクを処理していますので、後で再試行してください",
      "Die Sitzung verarbeitet Aufgaben, bitte versuchen Sie es später erneut",
      "В сеансе выполняется обработка задач, пожалуйста, повторите попытку позже",
      "La session traite des tâches, veuillez réessayer plus tard",
      "La sesión está procesando tareas, inténtelo de nuevo más tarde",
      "La sessione sta elaborando le attività, riprova più tardi",
      "A sessão está a processar tarefas, tente novamente mais tarde",
      "세션이 작업을 처리하고 있습니다,나중에 다시 시도하십시오"
    ],
    [
      "该请求不属于当前会话",
      "The request does not belong to the current session",
      "要求は現在のセッションに属していません",
      "Die Anfrage gehört nicht zur aktuellen Sitzung",
      "Запрос не относится к текущей сессии",
      "La demande n'appartient pas à la session en cours",
      "La solicitud no pertenece a la sesión actual",
      "La richiesta non appartiene alla sessione corrente",
      "O pedido não pertence à sessão actual",
      "요청이 현재 세션에 속하지 않습니다"
    ],
    [
      "语言已切换",
      "Language has been switched",
      "言語が切り替えられました",
      "Sprache wurde gewechselt",
      "Язык был изменен",
      "La langue a été changée",
      "Se ha cambiado el idioma",
      "La lingua è stata cambiata",
      "A língua foi alterada",
      "언어가 전환되었습니다."
    ],
    [
      "请先停止该会话的生成",
      "Please stop the generation of the session first",
      "最初にセッションの生成を停止してください",
      "Bitte stoppen Sie zuerst die Generierung der Sitzung",
      "Пожалуйста, сначала остановите создание сеанса",
      "Veuillez d'abord arrêter la génération de la session",
      "Detenga primero la generación de la sesión",
      "Si prega di interrompere la generazione della sessione prima",
      "Por favor, interrompa a geração da sessão primeiro",
      "먼저 세션의 생성을 중지하십시오"
    ],
    [
      "请先切换到文件所属会话",
      "Please switch to the session to which the file belongs first",
      "まず、ファイルが属するセッションに切り替えてください",
      "Bitte wechseln Sie zuerst zu der Sitzung, zu der die Datei gehört",
      "Пожалуйста, сначала переключитесь на сеанс, к которому относится файл",
      "Veuillez passer à la session à laquelle appartient le fichier en premier",
      "Cambie primero a la sesión a la que pertenece el archivo",
      "Si prega di passare alla sessione a cui il file appartiene prima",
      "Mude para a sessão à qual o ficheiro pertence primeiro",
      "먼저 파일이 속한 세션으로 전환하십시오"
    ],
    [
      "请先在主页配置并启用模型",
      "Please configure and enable the model on the homepage first",
      "まずホームページでモデルを設定して有効にしてください",
      "Bitte konfigurieren und aktivieren Sie das Modell zuerst auf der Homepage",
      "Пожалуйста, сначала настройте и включите модель на главной странице",
      "Veuillez d'abord configurer et activer le modèle sur la page d'accueil",
      "Configure y habilite primero el modelo en la página de inicio",
      "Si prega di configurare e abilitare il modello sulla homepage prima",
      "Configure e ative primeiro o modelo na página inicial",
      "먼저 홈페이지에서 모델을 구성하고 활성화하십시오"
    ],
    [
      "请先恢复或关闭上一次撤销",
      "Please restore or close the last undo first",
      "最初に最後の元に戻すか、閉じてください",
      "Bitte stellen Sie zuerst das letzte Rückgängigmachen wieder her oder schließen Sie es",
      "Пожалуйста, сначала восстановите или закройте последнюю отмену",
      "Veuillez d'abord restaurer ou fermer la dernière annulation",
      "Restaure o cierre el último deshacer primero",
      "Ripristinare o chiudere prima l'ultimo annullamento",
      "Restaure ou feche o último desfazer primeiro",
      "마지막 실행 취소를 먼저 복원하거나 닫습니다"
    ],
    [
      "请先选择一个已配置的模型",
      "Please select a configured model first",
      "最初に設定されたモデルを選択してください",
      "Bitte wählen Sie zuerst ein konfiguriertes Modell aus",
      "Пожалуйста, сначала выберите настроенную модель",
      "Veuillez d'abord sélectionner un modèle configuré",
      "Seleccione primero un modelo configurado",
      "Selezionare prima un modello configurato",
      "Selecione primeiro um modelo configurado",
      "먼저 구성된 모델을 선택하십시오"
    ],
    [
      "请先配置并启用模型",
      "Please configure and enable the model first",
      "最初にモデルを設定して有効にしてください",
      "Bitte konfigurieren und aktivieren Sie zuerst das Modell",
      "Пожалуйста, сначала настройте и включите модель",
      "Veuillez d'abord configurer et activer le modèle",
      "Configure y habilite el modelo primero",
      "Si prega di configurare e abilitare il modello in primo luogo",
      "Configure e ative o modelo primeiro",
      "먼저 모델을 구성하고 활성화하십시오"
    ],
    [
      "请先配置并启用模型服务商",
      "Please configure and enable the model service provider first",
      "まず、モデルサービスプロバイダを構成して有効にしてください",
      "Bitte konfigurieren und aktivieren Sie zuerst den Modelldienstanbieter",
      "Пожалуйста, сначала настройте и включите поставщика услуг model",
      "Veuillez d'abord configurer et activer le fournisseur de services de modèle",
      "Configure y habilite primero el proveedor de servicios modelo",
      "Configurare e abilitare prima il provider di servizi modello",
      "Configure e habilite o provedor de serviços modelo primeiro",
      "먼저 모델 서비스 공급자를 구성하고 활성화하십시오"
    ],
    [
      "请先配置并选择模型",
      "Please configure and select the model first",
      "最初にモデルを設定して選択してください",
      "Bitte konfigurieren und wählen Sie zuerst das Modell aus",
      "Пожалуйста, сначала настройте и выберите модель",
      "Veuillez d'abord configurer et sélectionner le modèle",
      "Configure y seleccione el modelo primero",
      "Si prega di configurare e selezionare il modello in primo luogo",
      "Configure e selecione primeiro o modelo",
      "먼저 모델을 구성하고 선택하십시오"
    ],
    [
      "请先配置模型",
      "Please configure the model first",
      "最初にモデルを設定してください",
      "Bitte konfigurieren Sie zuerst das Modell",
      "Пожалуйста, сначала настройте модель",
      "Veuillez d'abord configurer le modèle",
      "Configure primero el modelo",
      "Si prega di configurare il modello in primo luogo",
      "Configure primeiro o modelo",
      "먼저 모델을 구성하십시오"
    ],
    [
      "请在主页打开链接",
      "Please open the link on the homepage",
      "ホームページ上のリンクを開いてください",
      "Bitte öffnen Sie den Link auf der Homepage",
      "Пожалуйста, перейдите по ссылке на главной странице",
      "Veuillez ouvrir le lien sur la page d'accueil",
      "Por favor, abra el enlace en la página de inicio",
      "Si prega di aprire il link sulla homepage",
      "Por favor, abra o link na página inicial",
      "홈페이지의 링크를 열어주세요"
    ],
    [
      "请填写 MCP 名称",
      "Please fill in the MCP name",
      "MCP名をご記入ください",
      "Bitte geben Sie den MCP-Namen ein",
      "Пожалуйста, введите название MCP",
      "Veuillez remplir le nom du MCP",
      "Por favor, complete el nombre del MCP",
      "Si prega di compilare il nome MCP",
      "Por favor, preencha o nome do MCP",
      "전화번호"
    ],
    [
      "请填写 command 和字符串数组 args",
      "Please fill in command and string array args",
      "コマンドと文字列配列argsを入力してください",
      "Bitte geben Sie Befehls- und String-Array-Argumente ein",
      "Пожалуйста, заполните аргументы командного и строкового массивов",
      "Veuillez remplir la commande et le tableau de chaînes args",
      "Complete los argumentos de matriz de comandos y cadenas",
      "Si prega di compilare comando e stringa array args",
      "Por favor, preencha o comando e string array args",
      "명령 및 문자열 배열 인수를 입력하십시오"
    ],
    [
      "请指定要停止的会话",
      "Please specify the session to stop",
      "停止するセッションを指定してください",
      "Bitte geben Sie die zu beendende Sitzung an",
      "Пожалуйста, укажите, на каком сеансе следует остановиться",
      "Veuillez spécifier la session à arrêter",
      "Especifique la sesión que desea detener",
      "Specificare la sessione da interrompere",
      "Especifique a sessão a interromper",
      "중지할 세션을 지정하십시오"
    ],
    [
      "请查看这些附件。",
      "Please check these attachments.",
      "これらの添付ファイルを確認してください。",
      "Bitte überprüfen Sie diese Anhänge.",
      "Пожалуйста, ознакомьтесь с этими приложениями.",
      "Veuillez vérifier ces pièces jointes.",
      "Por favor revise estos archivos adjuntos.",
      "Si prega di controllare questi allegati.",
      "Verifique estes anexos.",
      "이 첨부 파일을 확인하십시오."
    ],
    [
      "请查看附件",
      "Please check the attachment",
      "添付ファイルをご確認ください",
      "Bitte überprüfen Sie den Anhang",
      "Пожалуйста, ознакомьтесь с приложением",
      "Veuillez vérifier la pièce jointe",
      "Por favor, compruebe el archivo adjunto",
      "Si prega di controllare l'allegato",
      "Verifique o anexo",
      "첨부 파일을 확인하시기 바랍니다"
    ],
    [
      "请求失败",
      "Request failed",
      "要求に失敗しました",
      "Anfrage fehlgeschlagen",
      "Запрос не выполнен",
      "La demande a échoué",
      "Solicitud fallida",
      "Richiesta non riuscita",
      "Falha no pedido",
      "요청 실패"
    ],
    [
      "请求超时，请重试",
      "The request timed out, please try again",
      "リクエストがタイムアウトした場合は、再試行してください",
      "Die Anfrage ist abgelaufen, bitte versuchen Sie es erneut",
      "Время выполнения запроса истекло, пожалуйста, повторите попытку",
      "La demande a expiré, veuillez réessayer",
      "Se agotó el tiempo de espera de la solicitud, inténtelo de nuevo",
      "La richiesta è scaduta, riprova",
      "O pedido expirou, tente novamente",
      "요청 시간 초과,다시 시도하십시오"
    ],
    [
      "请等待当前任务结束后再压缩",
      "Please wait for the current task to end before compressing",
      "圧縮する前に、現在のタスクが終了するのを待ってください",
      "Bitte warten Sie, bis die aktuelle Aufgabe beendet ist, bevor Sie komprimieren",
      "Пожалуйста, дождитесь завершения текущей задачи, прежде чем выполнять сжатие",
      "Veuillez attendre la fin de la tâche en cours avant de compresser",
      "Espere a que finalice la tarea actual antes de comprimir",
      "Attendere la fine dell'attività corrente prima di comprimere",
      "Aguarde até que a tarefa atual termine antes de comprimir",
      "압축하기 전에 현재 작업이 끝날 때까지 기다리십시오"
    ],
    [
      "请等待当前任务结束后再重置对话",
      "Please wait for the current task to end before resetting the conversation",
      "会話をリセットする前に、現在のタスクが終了するのを待ってください",
      "Warten Sie, bis die aktuelle Aufgabe beendet ist, bevor Sie die Konversation zurücksetzen",
      "Пожалуйста, дождитесь завершения текущей задачи, прежде чем возобновлять диалог",
      "Veuillez attendre la fin de la tâche en cours avant de réinitialiser la conversation",
      "Espere a que finalice la tarea actual antes de restablecer la conversación",
      "Attendere la fine dell'attività corrente prima di reimpostare la conversazione",
      "Aguarde o término da tarefa atual antes de redefinir a conversa",
      "대화를 재설정하기 전에 현재 작업이 끝날 때까지 기다리십시오"
    ],
    [
      "请等待当前操作结束后再撤销",
      "Please wait for the current operation to end before undoing",
      "元に戻す前に、現在の操作が終了するのを待ってください",
      "Warten Sie, bis der aktuelle Vorgang beendet ist, bevor Sie ihn rückgängig machen",
      "Пожалуйста, дождитесь завершения текущей операции, прежде чем отменять",
      "Veuillez attendre la fin de l'opération en cours avant d'annuler",
      "Espere a que finalice la operación actual antes de deshacer",
      "Attendere la fine dell'operazione corrente prima di annullare",
      "Aguarde até que a operação atual termine antes de desfazer",
      "실행 취소하기 전에 현재 작업이 끝날 때까지 기다리십시오"
    ],
    [
      "请选择 PNG、JPG、WEBP 或 GIF 图片",
      "Please select PNG, JPG, WEBP or GIF image",
      "選択してくださいPNG、JPG、WEBPまたはGIF画像",
      "Bitte wählen Sie ein PNG-, JPG-, WEBP- oder GIF-Bild aus",
      "Пожалуйста, выберите изображение в формате PNG, JPG, WEBP или GIF",
      "Veuillez sélectionner une image PNG, JPG, WEBP ou GIF",
      "Seleccione una imagen PNG, JPG, WEBP o GIF",
      "Si prega di selezionare PNG, JPG, WEBP o GIF immagine",
      "Por favor selecione Imagem PNG, JPG, WEBP ou GIF",
      "이미지 또는 이미지를 선택하십시오."
    ],
    [
      "请选择支持图片输入的模型",
      "Please select a model that supports image input",
      "画像入力に対応している機種を選択してください",
      "Bitte wählen Sie ein Modell, das die Bildeingabe unterstützt",
      "Пожалуйста, выберите модель, поддерживающую ввод изображения",
      "Veuillez sélectionner un modèle prenant en charge la saisie d'image",
      "Seleccione un modelo que admita la entrada de imágenes",
      "Si prega di selezionare un modello che supporta l'input di immagini",
      "Selecione um modelo que suporte a entrada de imagem",
      "이미지 입력을 지원하는 모델을 선택하십시오"
    ],
    [
      "请通过 npm start 启动 Electron 应用",
      "Please start the Electron application via npm start",
      "Npm start経由でElectronアプリケーションを起動してください",
      "Bitte starten Sie die Elektronenanwendung über npm start",
      "Пожалуйста, запустите приложение Electron через npm start",
      "Veuillez démarrer l'application Electron via npm start",
      "Inicie la aplicación Electron a través de npm start",
      "Si prega di avviare l'applicazione Electron tramite npm start",
      "Por favor, inicie a aplicação Electron via npm start",
      "전자 응용 프로그램을 통해 전자 응용 프로그램을 시작하십시오."
    ],
    [
      "读取图片失败",
      "Failed to read the picture",
      "画像を読むことができませんでした",
      "Das Bild konnte nicht gelesen werden",
      "Не удалось прочитать изображение",
      "Impossible de lire l'image",
      "No pude leer la imagen",
      "Impossibile leggere l'immagine",
      "Falha ao ler a imagem",
      "사진을 읽지 못함"
    ],
    [
      "读取失败：{0}",
      "Reading failed: {0}",
      "読み取りに失敗しました：{0}",
      "Lesen fehlgeschlagen: {0}",
      "Ошибка считывания: {0}",
      "Échec de la lecture: {0}",
      "Lectura fallida: {0}",
      "Lettura non riuscita: {0}",
      "Falha na leitura: {0}",
      "읽기 실패:{0}"
    ],
    [
      "资源文件",
      "Resource file",
      "リソースファイル",
      "Ressourcendateien",
      "Файл ресурсов",
      "Fichier de ressources",
      "Archivo de recursos",
      "File di risorse",
      "Ficheiro de recurso",
      "리소스 파일"
    ],
    [
      "资源文件 · {7}",
      "Resource file * {7}",
      "·{7}",
      "Ressourcendatei · {7}",
      "Файл ресурсов · {7}",
      "Fichier de ressources · {7}",
      "Archivo de recursos * {7}",
      "File di risorse * {7}",
      "Ficheiro do recurso * {7}",
      "리소스 파일*{7}"
    ],
    [
      "超时",
      "Timeout",
      "タイムアウト",
      "Timeouts",
      "Перерыв",
      "Délai d'Attente",
      "Tiempo de Espera",
      "Timeout",
      "Tempo limite",
      "타임아웃"
    ],
    [
      "轮",
      "wheel",
      "ホイール",
      "Rad",
      "колесо",
      "roue",
      "rueda",
      "ruota",
      "roda",
      "바퀴"
    ],
    [
      "输入 / 搜索指令；↑↓ 选择，Enter/Tab 插入，Esc 关闭。计划与审查为只读。",
      "Type / to search commands; ↑↓ select, Enter/Tab insert, Esc close. Planning and review are read-only.",
      "/ でコマンド検索、↑↓ 選択、Enter/Tab 挿入、Esc 閉じる。計画とレビューは読み取り専用です。",
      "/ zum Suchen eingeben; ↑↓ auswählen, Enter/Tab einfügen, Esc schließen. Planung und Review sind schreibgeschützt.",
      "Введите / для поиска команд; ↑↓ выбор, Enter/Tab вставка, Esc закрыть. Планирование и обзор — только чтение.",
      "Saisissez / pour chercher une commande ; ↑↓ sélectionner, Enter/Tab insérer, Esc fermer. La planification et la révision sont en lecture seule.",
      "Escribe / para buscar comandos; ↑↓ seleccionar, Enter/Tab insertar, Esc cerrar. La planificación y la revisión son de solo lectura.",
      "Digita / per cercare comandi; ↑↓ seleziona, Enter/Tab inserisci, Esc chiudi. Pianificazione e revisione sono in sola lettura.",
      "Digite / para pesquisar comandos; ↑↓ selecionar, Enter/Tab inserir, Esc fechar. Planejamento e revisão são somente leitura.",
      "/를 입력하여 명령 검색; ↑↓ 선택, Enter/Tab 삽입, Esc 닫기. 계획과 검토는 읽기 전용입니다."
    ],
    [
      "输入框角色、字体与显示",
      "Input box role, font and display",
      "入力ボックスの役割、フォントと表示",
      "Eingabefeld Rolle, Schriftart und Anzeige",
      "Роль поля ввода, шрифт и отображение",
      "Rôle, police et affichage de la zone de saisie",
      "Rol, fuente y visualización del cuadro de entrada",
      "Ruolo, carattere e visualizzazione della casella di input",
      "Função da caixa de entrada, fonte e exibição",
      "입력 상자 역할,글꼴 및 표시"
    ],
    [
      "运行验证",
      "Run verification",
      "実行検証",
      "Überprüfung ausführen",
      "Запустите проверку",
      "Exécuter la vérification",
      "Ejecutar verificación",
      "Esegui verifica",
      "Executar verificação",
      "검증 실행"
    ],
    [
      "返回 MCP 列表",
      "Return to MCP list",
      "MCPリストに戻る",
      "Zurück zur MCP-Liste",
      "Вернуться к списку MCP",
      "Retour à la liste des MCP",
      "Volver a la lista de MCP",
      "Torna alla lista MCP",
      "Voltar à lista MCP",
      "리스트로 돌아가기"
    ],
    [
      "返回会话",
      "Return to session",
      "セッションに戻る",
      "Zurück zur Sitzung",
      "Вернуться к сеансу",
      "Retour à la session",
      "Volver a la sesión",
      "Torna alla sessione",
      "Voltar à sessão",
      "세션으로 돌아 가기"
    ],
    [
      "返回列表",
      "Return list",
      "リストを返す",
      "Rückgabeliste",
      "Список возврата",
      "Liste de retour",
      "Lista de devoluciones",
      "Lista di ritorno",
      "Lista de devolução",
      "반환 목록"
    ],
    [
      "返回规则列表",
      "Return to the list of rules",
      "ルールのリストに戻る",
      "Zurück zur Liste der Regeln",
      "Вернитесь к списку правил",
      "Retour à la liste des règles",
      "Volver a la lista de reglas",
      "Torna all'elenco delle regole",
      "Voltar à lista de regras",
      "규칙 목록으로 돌아가기"
    ],
    [
      "进行中",
      "In progress",
      "進行中",
      "In Bearbeitung",
      "В процессе",
      "En cours",
      "En progreso",
      "In corso",
      "Em curso",
      "진행 중"
    ],
    [
      "连接",
      "connect",
      "接続",
      "verbinden",
      "связь",
      "se connecter",
      "conectar",
      "collegare",
      "ligar",
      "연결"
    ],
    [
      "连接外部工具与数据源",
      "Connect external tools and data sources",
      "外部ツールとデータソースの接続",
      "Anbindung externer Tools und Datenquellen",
      "Подключение внешних инструментов и источников данных",
      "Connectez des outils externes et des sources de données",
      "Conecte herramientas externas y fuentes de datos",
      "Collegare strumenti esterni e fonti di dati",
      "Ligar ferramentas externas e fontes de dados",
      "외부 도구 및 데이터 소스 연결"
    ],
    [
      "连接成功 · {0} 个模型",
      "Successfully connected * {0} models",
      "接続成功·{0}モデル",
      "Erfolgreiche Verbindung · {0} Modelle",
      "Успешное подключение · {0} моделей",
      "Connexion réussie · {0} modèles",
      "Conexión exitosa * {0} modelos",
      "Connessione riuscita * {0} modelli",
      "Conexão bem sucedida * {0} modelos",
      "성공적인 연결*{0} 모델"
    ],
    [
      "连接配置不是有效的 JSON",
      "The connection configuration is not valid JSON",
      "接続設定が有効なJSONではありません",
      "Die Verbindungskonfiguration ist ungültig JSON",
      "Неверная конфигурация подключения в формате JSON",
      "La configuration de la connexion n'est pas JSON valide",
      "La configuración de la conexión no es JSON válida",
      "La configurazione della connessione non è valida JSON",
      "A configuração da conexão não é JSON válido",
      "연결 구성이 올바르지 않습니다."
    ],
    [
      "连接配置必须是 JSON 对象",
      "The connection configuration must be a JSON object",
      "接続構成はJSONオブジェクトである必要があります",
      "Die Verbindungskonfiguration muss ein JSON-Objekt sein",
      "Конфигурация подключения должна быть представлена в виде объекта JSON",
      "La configuration de la connexion doit être un objet JSON",
      "La configuración de la conexión debe ser un objeto JSON",
      "La configurazione della connessione deve essere un oggetto JSON",
      "A configuração da conexão deve ser um objeto JSON",
      "연결 구성은 다음과 같아야 합니다"
    ],
    [
      "连接重试 {0}/{1} · {2} 秒后继续",
      "Connection retry {0}/{1} · {2} Continue in seconds",
      "{0}/{1}·{2}を接続して再試行し、秒後に続行します",
      "Verbinden und wiederholen Sie {0}/{1} · {2} und fahren Sie nach Sekunden fort",
      "Подключите и повторите попытку {0}/{1} ·{2} и продолжите через несколько секунд",
      "Connectez-vous et réessayez {0}/{1} ·{2} et continuez après quelques secondes",
      "Conecte y vuelva a intentar {0}/{1} ·{2} y continúe después de segundos",
      "Collegare e riprovare {0}/{1} * {2} e continuare dopo pochi secondi",
      "Conecte e tente novamente {0}/{1} * {2} e continue após segundos",
      "연결 및 재시도 {0}/{1}*{2} 초 후 계속"
    ],
    [
      "退出 Aelunae",
      "Exit Aelunae",
      "アチェルナールを出る",
      "Ausfahrt Aelunae",
      "Выход из Aelunaeа",
      "Sortie d'Aelunae",
      "Salida Aelunae",
      "Uscita Aelunae",
      "Saída Aelunae",
      "Aelunae 출구"
    ],
    [
      "退出码",
      "Exit code",
      "終了コード",
      "Ausstiegscode",
      "Код выхода",
      "Code de sortie",
      "Código de salida",
      "Codice di uscita",
      "Código de saída",
      "종료 코드"
    ],
    [
      "退出编辑模式",
      "Exit edit mode",
      "編集モードを終了する",
      "Bearbeitungsmodus verlassen",
      "Выйдите из режима редактирования",
      "Quitter le mode d'édition",
      "Salir del modo de edición",
      "Esci dalla modalità di modifica",
      "Sair do modo de edição",
      "편집 모드 종료"
    ],
    [
      "适应宽度",
      "Adapt to width",
      "幅に合わせる",
      "An Breite anpassen",
      "Адаптироваться к ширине",
      "S'adapter à la largeur",
      "Adaptarse al ancho",
      "Adattarsi alla larghezza",
      "Adaptar à largura",
      "폭에 적응"
    ],
    [
      "适应窗口",
      "Adapt to the window",
      "窓に適応する",
      "An das Fenster anpassen",
      "Адаптироваться к окну",
      "S'adapter à la fenêtre",
      "Adaptarse a la ventana",
      "Adattarsi alla finestra",
      "Adaptar-se à janela",
      "창에 적응"
    ],
    [
      "选择你熟悉的语言，立即应用到所有窗口。",
      "Choose the language you are familiar with and apply it to all windows immediately.",
      "使い慣れた言語を選択し、すぐにすべてのウィンドウに適用します。",
      "Wählen Sie die Sprache, mit der Sie vertraut sind, und wenden Sie sie sofort auf alle Fenster an.",
      "Выберите язык, с которым вы знакомы, и немедленно примените его ко всем Windows.",
      "Choisissez la langue que vous connaissez et appliquez-la immédiatement à toutes les fenêtres.",
      "Elija el idioma con el que está familiarizado y aplíquelo a todas las ventanas de inmediato.",
      "Scegli la lingua che conosci e applicala immediatamente a tutte le finestre.",
      "Escolha o idioma com o qual está familiarizado e aplique-o a todas as janelas imediatamente.",
      "당신이 익숙한 언어를 선택하고 즉시 모든 창에 적용 할 수 있습니다."
    ],
    [
      "选择对话",
      "Choose a conversation",
      "会話を選ぶ",
      "Wählen Sie eine Konversation",
      "Выберите тему для разговора",
      "Choisissez une conversation",
      "Elige una conversación",
      "Scegli una conversazione",
      "Escolha uma conversa",
      "대화 선택"
    ],
    [
      "选择模型 · {0} 个",
      "Select model · {0}",
      "モデルを選択 · {0}",
      "Modell wählen · {0}",
      "Выбрать модель · {0}",
      "Choisir un modèle · {0}",
      "Elegir modelo · {0}",
      "Scegli modello · {0}",
      "Escolher modelo · {0}",
      "모델 선택 · {0}"
    ],
    [
      "选择的子代理模型已被删除，请重新选择",
      "The selected sub-agent model has been deleted, please re-select",
      "選択したサブエージェントモデルが削除されましたので、再選択してください",
      "Das ausgewählte Subagenten-Modell wurde gelöscht, bitte wählen Sie es erneut aus",
      "Выбранная модель субагента была удалена, пожалуйста, выберите ее повторно",
      "Le modèle de sous-agent sélectionné a été supprimé, veuillez le sélectionner à nouveau",
      "El modelo de subagente seleccionado se ha eliminado, vuelva a seleccionarlo",
      "Il modello di agente secondario selezionato è stato eliminato, selezionare nuovamente",
      "O modelo de subagente selecionado foi excluído, por favor, selecione novamente",
      "선택한 하위 에이전트 모델이 삭제되었습니다."
    ],
    [
      "选择窗口截图",
      "Select window screenshot",
      "ウィンドウのスクリーンショットを選択",
      "Fenster-Screenshot auswählen",
      "Выберите скриншот окна",
      "Sélectionnez la capture d'écran de la fenêtre",
      "Captura de pantalla de la ventana de selección",
      "Seleziona finestra screenshot",
      "Seleccionar imagem da janela",
      "창 스크린샷 선택"
    ],
    [
      "选择语言",
      "Choose language",
      "言語を選択",
      "Sprache wählen",
      "Выберите язык",
      "Choisir la langue",
      "Elegir idioma",
      "Scegli la lingua",
      "Escolha o idioma",
      "언어 선택"
    ],
    [
      "选择项目目录",
      "Select project directory",
      "プロジェクトディレクトリを選択",
      "Projektverzeichnis auswählen",
      "Выберите каталог проекта",
      "Sélectionner le répertoire du projet",
      "Seleccionar directorio de proyectos",
      "Seleziona la directory del progetto",
      "Seleccionar directório de projectos",
      "프로젝트 디렉터리 선택"
    ],
    [
      "配置服务商与模型",
      "Configuration service provider and model",
      "構成サービスプロバイダとモデル",
      "Konfigurationsdienstanbieter und -modell",
      "Поставщик услуг настройки и модель",
      "Fournisseur de services de configuration et modèle",
      "Modelo y proveedor de servicios de configuración",
      "Fornitore di servizi di configurazione e modello",
      "Fornecedor de serviços de configuração e modelo",
      "구성 서비스 공급자 및 모델"
    ],
    [
      "重新发送回复",
      "Resend reply",
      "返信を再送信",
      "Antwort erneut senden",
      "Отправить ответ повторно",
      "Renvoyer la réponse",
      "Reenviar respuesta",
      "Rispedisci risposta",
      "Reenviar resposta",
      "답장 다시 보내기"
    ],
    [
      "重置并继承",
      "Reset and inherit",
      "リセットと継承",
      "Zurücksetzen und erben",
      "Сброс и наследование",
      "Réinitialiser et hériter",
      "Restablecer y heredar",
      "Reimposta ed eredita",
      "Repor e herdar",
      "재설정 및 상속"
    ],
    [
      "重置并继承摘要？",
      "Reset and inherit the summary?",
      "要約をリセットして継承しますか？",
      "Die Zusammenfassung zurücksetzen und erben?",
      "Сбросить и унаследовать сводку?",
      "Réinitialiser et hériter du résumé?",
      "Restablecer y heredar el resumen?",
      "Reimposta ed eredita il riepilogo?",
      "Redefinir e herdar o resumo?",
      "요약 재설정 및 상속?"
    ],
    [
      "重试",
      "Retry",
      "再試行",
      "Retry",
      "Повторить попытку",
      "Réessayer",
      "Reintentar",
      "Ritentare",
      "Tentar novamente",
      "다시 시도"
    ],
    [
      "长期记忆",
      "Long-term memory",
      "長期記憶",
      "Langzeitgedächtnis",
      "Долговременная память",
      "Mémoire à long terme",
      "Memoria a largo plazo",
      "Memoria a lungo termine",
      "Memória de longo prazo",
      "장기 기억"
    ],
    [
      "间隔（分钟，5–10080）",
      "Interval (minutes, 5-10080)",
      "間隔（分、5-10080）",
      "Intervall (Minuten, 5-10080)",
      "Интервал (минуты, 5-10080)",
      "Intervalle (minutes, 5-10080)",
      "Intervalo (minutos, 5-10080)",
      "Intervallo (minuti, 5-10080)",
      "Intervalo (minutos, 5-10080)",
      "간격(분,5-10080)"
    ],
    [
      "需要对应频道 history 与 chat:write 权限。每 65 秒读取，最多 15 条；话题内后续回复需使用事件桥接。",
      "The corresponding channel history and chat:write permissions are required.Read every 65 seconds, up to 15 pieces; follow-up replies in the topic need to use event bridging.",
      "対応するチャンネル履歴とチャット:書き込み権限が必要です。トピック内のフォローアップ返信は、イベントブリッジングを使用する必要があります。",
      "Der entsprechende Kanalverlauf und Chat: Schreibrechte sind erforderlich.Lesen Sie alle 65 Sekunden bis zu 15 Teile; Folgeantworten im Thema müssen Event Bridging verwenden.",
      "Соответствующая история канала и чат: требуются разрешения на запись.Читайте каждые 65 секунд, до 15 фрагментов; для последующих ответов в теме необходимо использовать связывание событий.",
      "L'historique des chaînes et les autorisations chat:write correspondantes sont requis.Lisez toutes les 65 secondes, jusqu'à 15 pièces; les réponses de suivi dans le sujet doivent utiliser le pontage d'événements.",
      "Se requieren los permisos correspondientes de historial de canales y chat:escritura.Lea cada 65 segundos, hasta 15 piezas; las respuestas de seguimiento en el tema deben usar puentes de eventos.",
      "La cronologia del canale corrispondente e chat: permessi di scrittura sono necessari.Leggi ogni 65 secondi, fino a 15 pezzi; le risposte di follow-up nell'argomento devono utilizzare il bridging degli eventi.",
      "O histórico do canal correspondente e as permissões chat:write são necessárias.Leia a cada 65 segundos, até 15 peças; as respostas de acompanhamento no tópico precisam usar a ponte de eventos.",
      "해당 채널 기록 및 채팅:쓰기 권한이 필요합니다.65 초마다 최대 15 개까지 읽을 수 있습니다.주제에 대한 후속 답변은 이벤트 브리징을 사용해야 합니다."
    ],
    [
      "需适配",
      "Need to adapt",
      "適応する必要があります",
      "Müssen sich anpassen",
      "Необходимость адаптации",
      "Besoin d'adaptation",
      "Necesidad de adaptarse",
      "Necessità di adattarsi",
      "Necessidade de adaptação",
      "적응 필요"
    ],
    [
      "项",
      "item",
      "アイテム",
      "Element",
      "пункт",
      "article",
      "artículo",
      "elemento",
      "artigo",
      "항목"
    ],
    [
      "项目目录",
      "Project catalog",
      "プロジェクトカタログ",
      "Projektkatalog",
      "Каталог проектов",
      "Catalogue de projets",
      "Catálogo de proyectos",
      "Catalogo progetti",
      "Catálogo do projecto",
      "프로젝트 카탈로그"
    ],
    [
      "首次连接建立消息位置；仅允许列表内用户的新消息可以触发任务。",
      "The first connection establishes the message location; only new messages from users in the list are allowed to trigger tasks.",
      "最初の接続でメッセージの場所が確立され、リスト内のユーザーからの新しいメッセージのみがタスクをトリガーできます。",
      "Die erste Verbindung stellt den Nachrichtenspeicherort her; Nur neue Nachrichten von Benutzern in der Liste dürfen Aufgaben auslösen.",
      "При первом подключении устанавливается местоположение сообщения; только новые сообщения от пользователей из списка могут запускать задачи.",
      "La première connexion établit l'emplacement du message; seuls les nouveaux messages des utilisateurs de la liste sont autorisés à déclencher des tâches.",
      "La primera conexión establece la ubicación del mensaje; solo los mensajes nuevos de los usuarios de la lista pueden activar tareas.",
      "La prima connessione stabilisce la posizione del messaggio; solo i nuovi messaggi degli utenti nell'elenco possono attivare le attività.",
      "A primeira ligação estabelece a localização da mensagem; apenas as novas mensagens dos utilizadores da lista podem desencadear tarefas.",
      "첫 번째 연결은 메시지 위치를 설정하며 목록에 있는 사용자의 새 메시지만 작업을 트리거할 수 있습니다."
    ],
    [
      "默认使用任务专属工作目录",
      "The task-specific working directory is used by default",
      "既定では、タスク固有の作業ディレクトリが使用されます",
      "Standardmäßig wird das aufgabenspezifische Arbeitsverzeichnis verwendet",
      "По умолчанию используется рабочий каталог, относящийся к конкретной задаче",
      "Le répertoire de travail spécifique à la tâche est utilisé par défaut",
      "El directorio de trabajo específico de la tarea se usa de forma predeterminada",
      "La directory di lavoro specifica dell'attività viene utilizzata per impostazione predefinita",
      "O diretório de trabalho específico da tarefa é usado por padrão",
      "작업별 작업 디렉터리는 기본적으로 사용됩니다"
    ],
    [
      "，未保存",
      ", Not saved",
      "、保存されません",
      ", Nicht gespeichert",
      ", Не сохраненный",
      ", Non enregistré",
      ", No guardado",
      ", Non salvato",
      ", Não salvo",
      ",저장되지 않음"
    ],
    [
      "光标样式",
      "Cursor style",
      "カーソルの形",
      "Cursor-Stil",
      "Стиль курсора",
      "Style du curseur",
      "Estilo del cursor",
      "Stile del cursore",
      "Estilo do cursor",
      "커서 스타일"
    ],
    [
      "输入框里闪烁光标的形状",
      "Shape of the blinking input cursor",
      "入力欄で点滅するカーソルの形",
      "Form des blinkenden Eingabecursors",
      "Форма мигающего курсора ввода",
      "Forme du curseur clignotant dans le champ de saisie",
      "Forma del cursor parpadeante del campo de texto",
      "Forma del cursore lampeggiante nel campo di testo",
      "Forma do cursor piscante no campo de texto",
      "입력란에서 깜박이는 커서 모양"
    ],
    [
      "竖线",
      "Line",
      "縦線",
      "Linie",
      "Линия",
      "Trait vertical",
      "Línea vertical",
      "Linea verticale",
      "Linha vertical",
      "세로줄"
    ],
    [
      "方块",
      "Block",
      "ブロック",
      "Block",
      "Блок",
      "Bloc",
      "Bloque",
      "Blocco",
      "Bloco",
      "블록"
    ],
    [
      "下划线",
      "Underline",
      "下線",
      "Unterstrich",
      "Подчёркивание",
      "Soulignement",
      "Subrayado",
      "Trattino basso",
      "Sublinhado",
      "밑줄"
    ],
    [
      "副标题",
      "Caption",
      "サブタイトル",
      "Untertitel",
      "Подзаголовок",
      "Sous-titre",
      "Subtítulo",
      "Sottotitolo",
      "Subtítulo",
      "부제목"
    ],
    [
      "输入框下方的一行小字，可留空",
      "A short caption below the input; optional",
      "入力欄の下に表示する短い説明。省略可",
      "Kurzer Text unter der Eingabe; optional",
      "Короткая подпись под полем ввода; необязательно",
      "Courte légende sous le champ de saisie ; facultatif",
      "Texto breve bajo el campo de entrada; opcional",
      "Breve testo sotto il campo di immissione; facoltativo",
      "Texto breve abaixo do campo de entrada; opcional",
      "입력란 아래에 표시할 짧은 문구입니다. 비워 두어도 됩니다"
    ],
    [
      "例如：按 Enter 发送",
      "For example: Press Enter to send",
      "例：Enter で送信",
      "Zum Beispiel: Enter zum Senden",
      "Например: Enter для отправки",
      "Exemple : Entrée pour envoyer",
      "Ejemplo: Enter para enviar",
      "Esempio: Invio per inviare",
      "Exemplo: Enter para enviar",
      "예: Enter 키로 보내기"
    ],
    [
      "桌面操作",
      "Desktop control",
      "パソコン操作",
      "Computerbedienung",
      "Управление компьютером",
      "Utilisation de l’ordinateur",
      "Uso del ordenador",
      "Uso del computer",
      "Uso do computador",
      "컴퓨터 사용"
    ],
    [
      "{0} 行",
      "{0} lines",
      "{0} 行",
      "{0} Zeilen",
      "Строк: {0}",
      "{0} lignes",
      "{0} líneas",
      "{0} righe",
      "{0} linhas",
      "{0}줄"
    ],
    [
      "动画质量",
      "Animation quality",
      "アニメーション品質",
      "Animationsqualität",
      "Качество анимации",
      "Qualité des animations",
      "Calidad de animación",
      "Qualità delle animazioni",
      "Qualidade das animações",
      "애니메이션 품질"
    ],
    [
      "自动根据设备和实际流畅度调整；也可手动选择",
      "Auto adjusts to your device and observed smoothness; you can also choose manually",
      "デバイスと動作の滑らかさに応じて自動調整します。手動でも選べます",
      "Automatische Anpassung an Gerät und gemessene Flüssigkeit; manuelle Auswahl möglich",
      "Автонастройка по устройству и плавности работы; возможен ручной выбор",
      "Ajustement automatique selon l’appareil et la fluidité observée ; sélection manuelle possible",
      "Ajuste automático según el dispositivo y la fluidez observada; también puedes elegir manualmente",
      "Regolazione automatica in base al dispositivo e alla fluidità osservata; puoi anche scegliere manualmente",
      "Ajuste automático conforme o dispositivo e a fluidez observada; a seleção manual é possível",
      "기기와 실제 움직임의 부드러움에 맞춰 자동 조정하며, 직접 선택할 수도 있습니다"
    ],
    [
      "均衡",
      "Balanced",
      "バランス",
      "Ausgewogen",
      "Сбалансированное",
      "Équilibrée",
      "Equilibrada",
      "Bilanciata",
      "Equilibrada",
      "균형"
    ],
    [
      "流畅优先",
      "Prioritize smoothness",
      "滑らかさ優先",
      "Flüssigkeit bevorzugen",
      "Приоритет плавности",
      "Privilégier la fluidité",
      "Priorizar la fluidez",
      "Priorità alla fluidità",
      "Priorizar a fluidez",
      "부드러운 동작 우선"
    ],
    [
      "拖动角色可沿输入框上沿左右移动，两侧各留 10px；位置自动保存。",
      "Drag the character along the top of the input, leaving 10 px on each side. Its position is saved automatically.",
      "キャラクターを入力欄の上端に沿って左右にドラッグできます。両端に10pxの余白を残し、位置は自動保存されます。",
      "Figur am oberen Eingaberand verschieben; beidseitig bleiben 10 px frei. Die Position wird automatisch gespeichert.",
      "Перетаскивайте персонажа вдоль верхнего края поля, оставляя по 10 пкс с каждой стороны. Положение сохраняется автоматически.",
      "Faites glisser le personnage le long du haut du champ en gardant 10 px de chaque côté. La position est enregistrée automatiquement.",
      "Arrastra el personaje por el borde superior del campo dejando 10 px a cada lado. La posición se guarda automáticamente.",
      "Trascina il personaggio lungo il bordo superiore del campo lasciando 10 px per lato. La posizione viene salvata automaticamente.",
      "Arraste o personagem pela borda superior do campo, deixando 10 px de cada lado. A posição é salva automaticamente.",
      "입력창 위쪽 가장자리를 따라 캐릭터를 좌우로 드래그하세요. 양쪽에 10px 여백을 두며 위치는 자동 저장됩니다."
    ],
    [
      "角色列表",
      "Characters",
      "キャラクター一覧",
      "Figuren",
      "Персонажи",
      "Personnages",
      "Personajes",
      "Personaggi",
      "Personagens",
      "캐릭터 목록"
    ],
    [
      "切换后立即应用；上传的图片会保存在本机。",
      "Changes apply immediately; uploaded images are stored on this device.",
      "変更はすぐに適用され、アップロードした画像はこの端末に保存されます。",
      "Änderungen gelten sofort; hochgeladene Bilder werden auf diesem Gerät gespeichert.",
      "Изменения применяются сразу; загруженные изображения хранятся на этом устройстве.",
      "Les changements sont immédiats ; les images importées sont enregistrées sur cet appareil.",
      "Los cambios se aplican al instante; las imágenes se guardan en este dispositivo.",
      "Le modifiche sono immediate; le immagini caricate vengono salvate su questo dispositivo.",
      "As alterações são imediatas; as imagens enviadas ficam salvas neste dispositivo.",
      "변경 사항은 즉시 적용되며 업로드한 이미지는 이 기기에 저장됩니다."
    ],
    [
      "内置 · 动态像素",
      "Built-in · Animated pixel art",
      "内蔵 · アニメーションピクセルアート",
      "Integriert · Animierte Pixelgrafik",
      "Встроенный · Анимированный пиксель-арт",
      "Intégré · Pixel art animé",
      "Integrado · Arte de píxeles animado",
      "Integrato · Pixel art animata",
      "Integrado · Pixel art animada",
      "기본 제공 · 움직이는 픽셀 아트"
    ],
    [
      "添加角色",
      "Add character",
      "キャラクターを追加",
      "Figur hinzufügen",
      "Добавить персонажа",
      "Ajouter un personnage",
      "Añadir personaje",
      "Aggiungi personaggio",
      "Adicionar personagem",
      "캐릭터 추가"
    ],
    [
      "PNG / JPG / WEBP / GIF，每张 ≤ 3 MB，最多 8 个。透明背景、坐姿图片效果更好。",
      "PNG / JPG / WEBP / GIF, up to 3 MB each and 8 characters. Transparent backgrounds and seated poses work best.",
      "PNG / JPG / WEBP / GIF、1枚3 MB以下、最大8体。背景透過の座り姿がおすすめです。",
      "PNG / JPG / WEBP / GIF, je bis zu 3 MB, maximal 8 Figuren. Transparente Hintergründe und sitzende Posen eignen sich am besten.",
      "PNG / JPG / WEBP / GIF, до 3 МБ на файл, до 8 персонажей. Лучше подходят прозрачный фон и сидячая поза.",
      "PNG / JPG / WEBP / GIF, 3 Mo par image et 8 personnages maximum. Préférez un fond transparent et une pose assise.",
      "PNG / JPG / WEBP / GIF, hasta 3 MB por imagen y 8 personajes. Se recomienda fondo transparente y pose sentada.",
      "PNG / JPG / WEBP / GIF, massimo 3 MB per immagine e 8 personaggi. Meglio sfondi trasparenti e pose sedute.",
      "PNG / JPG / WEBP / GIF, até 3 MB por imagem e 8 personagens. Fundos transparentes e poses sentadas funcionam melhor.",
      "PNG / JPG / WEBP / GIF, 이미지당 최대 3MB, 캐릭터 최대 8개. 투명 배경과 앉은 자세를 권장합니다."
    ],
    [
      "上传角色",
      "Upload character",
      "キャラクターをアップロード",
      "Figur hochladen",
      "Загрузить персонажа",
      "Importer un personnage",
      "Subir personaje",
      "Carica personaggio",
      "Enviar personagem",
      "캐릭터 업로드"
    ],
    [
      "保存待机参考图",
      "Save idle reference image",
      "待機ポーズの参考画像を保存",
      "Referenzbild der Ruhepose speichern",
      "Сохранить референс позы ожидания",
      "Enregistrer la référence au repos",
      "Guardar referencia en reposo",
      "Salva riferimento a riposo",
      "Salvar referência em repouso",
      "대기 자세 참고 이미지 저장"
    ],
    [
      "保存工作参考图",
      "Save working reference image",
      "作業ポーズの参考画像を保存",
      "Referenzbild der Arbeitspose speichern",
      "Сохранить референс рабочей позы",
      "Enregistrer la référence au travail",
      "Guardar referencia de trabajo",
      "Salva riferimento al lavoro",
      "Salvar referência de trabalho",
      "작업 자세 참고 이미지 저장"
    ],
    [
      "待机",
      "Idle",
      "待機",
      "Ruhepose",
      "Ожидание",
      "Au repos",
      "En reposo",
      "A riposo",
      "Em repouso",
      "대기"
    ],
    [
      "工作 · 笔记本",
      "Working · Laptop",
      "作業 · ノートPC",
      "Arbeit · Laptop",
      "Работа · Ноутбук",
      "Au travail · Ordinateur portable",
      "Trabajando · Portátil",
      "Al lavoro · Portatile",
      "Trabalhando · Notebook",
      "작업 · 노트북"
    ],
    [
      "动作预览",
      "Pose preview",
      "ポーズプレビュー",
      "Posenvorschau",
      "Предпросмотр поз",
      "Aperçu des poses",
      "Vista previa de poses",
      "Anteprima delle pose",
      "Prévia das poses",
      "자세 미리보기"
    ],
    [
      "Lunessa 与 Sunniva 在执行任务时切换工作姿态；点击角色可打招呼",
      "Lunessa and Sunniva switch to a working pose during tasks; click a character to say hello",
      "LunessaとSunnivaはタスク中に作業ポーズへ切り替わります。クリックすると挨拶します",
      "Lunessa und Sunniva wechseln bei Aufgaben zur Arbeitspose; zum Grüßen auf die Figur klicken",
      "Lunessa и Sunniva принимают рабочую позу во время задач; нажмите на персонажа, чтобы поздороваться",
      "Lunessa et Sunniva adoptent une pose de travail pendant les tâches ; cliquez sur un personnage pour le saluer",
      "Lunessa y Sunniva adoptan una pose de trabajo durante las tareas; haz clic para saludar",
      "Lunessa e Sunniva assumono una posa di lavoro durante le attività; fai clic per salutarle",
      "Lunessa e Sunniva adotam uma pose de trabalho durante as tarefas; clique para cumprimentar",
      "Lunessa와 Sunniva는 작업 중 작업 자세로 전환합니다. 캐릭터를 클릭하면 인사합니다"
    ],
    [
      "内置角色",
      "Built-in characters",
      "内蔵キャラクター",
      "Integrierte Figuren",
      "Встроенные персонажи",
      "Personnages intégrés",
      "Personajes integrados",
      "Personaggi integrati",
      "Personagens integrados",
      "기본 캐릭터"
    ],
    [
      "双姿态原画 · 可沿文本框上沿左右拖动",
      "Two illustrated poses · Drag along the top of the text box",
      "2種類の描き下ろしポーズ · 入力欄の上端に沿って左右にドラッグ可能",
      "Zwei illustrierte Posen · Am oberen Textfeldrand verschiebbar",
      "Две рисованные позы · Перемещение вдоль верхнего края поля",
      "Deux poses illustrées · Déplacement le long du haut du champ",
      "Dos poses ilustradas · Arrastra por el borde superior del campo",
      "Due pose illustrate · Trascina lungo il bordo superiore del campo",
      "Duas poses ilustradas · Arraste pela borda superior do campo",
      "두 가지 일러스트 자세 · 입력창 위쪽을 따라 좌우로 드래그"
    ],
    [
      "内置角色有眨眼、发丝与打字动作，Sunniva 的翅膀也会轻轻摆动。关闭后静止；GIF 保留原动画。",
      "Built-in characters blink, move their hair and type; Sunniva also gently flutters her wings. Turn this off to pause these animations; GIFs keep their original animation.",
      "内蔵キャラクターは瞬きや髪、タイピングの動きがあり、Sunnivaの羽も揺れます。オフにすると静止します。GIF本来のアニメーションは維持されます。",
      "Integrierte Figuren blinzeln, bewegen Haare und tippen; Sunnivas Flügel bewegen sich sanft. Ausschalten pausiert diese Animationen; GIFs behalten ihre eigene Animation.",
      "Встроенные персонажи моргают, шевелят волосами и печатают; крылья Sunniva слегка покачиваются. Отключение останавливает эти движения; GIF сохраняют исходную анимацию.",
      "Les personnages intégrés clignent des yeux, bougent les cheveux et tapent ; les ailes de Sunniva battent doucement. Désactivez pour figer ces mouvements ; les GIF conservent leur animation.",
      "Los personajes integrados parpadean, mueven el pelo y escriben; Sunniva también mueve las alas. Desactiva para pausar estos movimientos; los GIF conservan su animación.",
      "I personaggi integrati sbattono le palpebre, muovono i capelli e digitano; Sunniva muove anche le ali. Disattiva per fermare questi movimenti; le GIF mantengono la loro animazione.",
      "Os personagens integrados piscam, movem os cabelos e digitam; Sunniva também move as asas. Desative para pausar esses movimentos; GIFs mantêm a animação original.",
      "기본 캐릭터는 눈을 깜빡이고 머리카락을 움직이며 타이핑하고, Sunniva의 날개도 가볍게 움직입니다. 끄면 정지하며 GIF의 원래 애니메이션은 유지됩니다."
    ],
    [
      "选择{0}",
      "Select {0}",
      "{0}を選択",
      "{0} auswählen",
      "Выбрать {0}",
      "Choisir {0}",
      "Elegir {0}",
      "Seleziona {0}",
      "Selecionar {0}",
      "{0} 선택"
    ],
    [
      "查看 {0} 原始参考图",
      "View original reference images for {0}",
      "{0}の元の参考画像を表示",
      "Originalreferenzen für {0} ansehen",
      "Показать исходные референсы {0}",
      "Voir les références originales de {0}",
      "Ver referencias originales de {0}",
      "Visualizza i riferimenti originali di {0}",
      "Ver referências originais de {0}",
      "{0}의 원본 참고 이미지 보기"
    ],
    [
      "{0} 原始参考图：待机",
      "{0} original reference: idle",
      "{0}の元の参考画像：待機",
      "{0} Originalreferenz: Ruhepose",
      "{0}, исходный референс: ожидание",
      "Référence originale de {0} : au repos",
      "Referencia original de {0}: en reposo",
      "Riferimento originale di {0}: a riposo",
      "Referência original de {0}: em repouso",
      "{0} 원본 참고 이미지: 대기"
    ],
    [
      "{0} 原始参考图：工作 · 笔记本",
      "{0} original reference: working · laptop",
      "{0}の元の参考画像：作業 · ノートPC",
      "{0} Originalreferenz: Arbeit · Laptop",
      "{0}, исходный референс: работа · ноутбук",
      "Référence originale de {0} : au travail · ordinateur portable",
      "Referencia original de {0}: trabajando · portátil",
      "Riferimento originale di {0}: al lavoro · portatile",
      "Referência original de {0}: trabalhando · notebook",
      "{0} 원본 참고 이미지: 작업 · 노트북"
    ],
    [
      "{0} · 左右拖动移动 · 两侧各留 10px",
      "{0} · Drag left or right · 10 px margin on each side",
      "{0} · 左右にドラッグして移動 · 両端に10pxの余白",
      "{0} · Nach links oder rechts ziehen · Beidseitig 10 px Abstand",
      "{0} · Перетаскивайте влево или вправо · По 10 пкс с каждой стороны",
      "{0} · Glisser à gauche ou à droite · Marge de 10 px de chaque côté",
      "{0} · Arrastra a izquierda o derecha · Margen de 10 px a cada lado",
      "{0} · Trascina a sinistra o destra · Margine di 10 px per lato",
      "{0} · Arraste para a esquerda ou direita · Margem de 10 px de cada lado",
      "{0} · 좌우로 드래그하여 이동 · 양쪽 여백 10px"
    ],
    [
      "{0} · 左右拖动移动 · 两侧各留 10px · 点击打招呼",
      "{0} · Drag left or right · 10 px margin on each side · Click to say hello",
      "{0} · 左右にドラッグして移動 · 両端に10pxの余白 · クリックして挨拶",
      "{0} · Nach links oder rechts ziehen · Beidseitig 10 px Abstand · Zum Grüßen klicken",
      "{0} · Перетаскивайте влево или вправо · По 10 пкс с каждой стороны · Нажмите, чтобы поздороваться",
      "{0} · Glisser à gauche ou à droite · Marge de 10 px de chaque côté · Cliquer pour saluer",
      "{0} · Arrastra a izquierda o derecha · Margen de 10 px a cada lado · Haz clic para saludar",
      "{0} · Trascina a sinistra o destra · Margine di 10 px per lato · Fai clic per salutare",
      "{0} · Arraste para a esquerda ou direita · Margem de 10 px de cada lado · Clique para cumprimentar",
      "{0} · 좌우로 드래그하여 이동 · 양쪽 여백 10px · 클릭하여 인사"
    ],
    [
      "{0}，左右拖动或按方向键移动",
      "{0}, drag left or right or use the arrow keys to move",
      "{0}、左右にドラッグするか矢印キーで移動",
      "{0}, zum Verschieben ziehen oder Pfeiltasten verwenden",
      "{0}, перетаскивайте или используйте клавиши со стрелками",
      "{0}, glisser à gauche ou à droite ou utiliser les touches fléchées",
      "{0}, arrastra a izquierda o derecha o usa las flechas para mover",
      "{0}, trascina a sinistra o destra o usa i tasti freccia",
      "{0}, arraste para a esquerda ou direita ou use as setas para mover",
      "{0}, 좌우로 드래그하거나 방향키로 이동"
    ],
    [
      "{0}，左右拖动或按方向键移动，点击打招呼",
      "{0}, drag left or right or use the arrow keys to move; click to say hello",
      "{0}、左右にドラッグするか矢印キーで移動、クリックで挨拶",
      "{0}, zum Verschieben ziehen oder Pfeiltasten verwenden; zum Grüßen klicken",
      "{0}, перетаскивайте или используйте клавиши со стрелками; нажмите, чтобы поздороваться",
      "{0}, glisser ou utiliser les touches fléchées pour déplacer ; cliquer pour saluer",
      "{0}, arrastra o usa las flechas para mover; haz clic para saludar",
      "{0}, trascina o usa i tasti freccia per spostare; fai clic per salutare",
      "{0}, arraste ou use as setas para mover; clique para cumprimentar",
      "{0}, 좌우로 드래그하거나 방향키로 이동하고 클릭하여 인사"
    ],
    [
      "请选择 PNG、JPG、WEBP 或 GIF 图片。",
      "Choose a PNG, JPG, WEBP or GIF image.",
      "PNG、JPG、WEBP、GIFの画像を選択してください。",
      "Bitte ein PNG-, JPG-, WEBP- oder GIF-Bild auswählen.",
      "Выберите изображение PNG, JPG, WEBP или GIF.",
      "Choisissez une image PNG, JPG, WEBP ou GIF.",
      "Elige una imagen PNG, JPG, WEBP o GIF.",
      "Scegli un’immagine PNG, JPG, WEBP o GIF.",
      "Escolha uma imagem PNG, JPG, WEBP ou GIF.",
      "PNG, JPG, WEBP 또는 GIF 이미지를 선택하세요."
    ],
    [
      "每张角色图片需要在 3 MB 以内。",
      "Each character image must be 3 MB or smaller.",
      "キャラクター画像は1枚3 MB以下にしてください。",
      "Jedes Figurenbild darf höchstens 3 MB groß sein.",
      "Размер изображения персонажа не должен превышать 3 МБ.",
      "Chaque image de personnage doit faire au maximum 3 Mo.",
      "Cada imagen de personaje debe ocupar como máximo 3 MB.",
      "Ogni immagine del personaggio deve essere di massimo 3 MB.",
      "Cada imagem de personagem deve ter no máximo 3 MB.",
      "각 캐릭터 이미지는 3MB 이하여야 합니다."
    ],
    [
      "图片读取失败，请重新选择。",
      "Could not read the image. Please choose it again.",
      "画像を読み込めませんでした。もう一度選択してください。",
      "Das Bild konnte nicht gelesen werden. Bitte erneut auswählen.",
      "Не удалось прочитать изображение. Выберите его снова.",
      "Impossible de lire l’image. Veuillez la sélectionner à nouveau.",
      "No se pudo leer la imagen. Vuelve a seleccionarla.",
      "Impossibile leggere l’immagine. Selezionala di nuovo.",
      "Não foi possível ler a imagem. Selecione-a novamente.",
      "이미지를 읽을 수 없습니다. 다시 선택하세요."
    ],
    [
      "无法解码这张图片，请选择有效的图片文件。",
      "Could not decode this image. Choose a valid image file.",
      "画像をデコードできません。有効な画像ファイルを選択してください。",
      "Das Bild konnte nicht dekodiert werden. Bitte eine gültige Bilddatei auswählen.",
      "Не удалось декодировать изображение. Выберите корректный файл изображения.",
      "Impossible de décoder cette image. Choisissez un fichier image valide.",
      "No se pudo decodificar la imagen. Elige un archivo de imagen válido.",
      "Impossibile decodificare l’immagine. Scegli un file immagine valido.",
      "Não foi possível decodificar a imagem. Escolha um arquivo de imagem válido.",
      "이미지를 해석할 수 없습니다. 올바른 이미지 파일을 선택하세요."
    ],
    [
      "图片宽高不能超过 4096 像素。",
      "Image width and height must not exceed 4096 pixels.",
      "画像の幅と高さは4096ピクセル以下にしてください。",
      "Bildbreite und -höhe dürfen 4096 Pixel nicht überschreiten.",
      "Ширина и высота изображения не должны превышать 4096 пикселей.",
      "La largeur et la hauteur de l’image ne doivent pas dépasser 4096 pixels.",
      "El ancho y el alto de la imagen no pueden superar los 4096 píxeles.",
      "La larghezza e l’altezza dell’immagine non devono superare 4096 pixel.",
      "A largura e a altura da imagem não podem exceder 4096 pixels.",
      "이미지의 너비와 높이는 4096픽셀 이하여야 합니다."
    ],
    [
      "最多保存 8 个自定义角色，请先删除一个。",
      "You can save up to 8 custom characters. Delete one first.",
      "カスタムキャラクターは最大8体です。先に1体削除してください。",
      "Maximal 8 eigene Figuren möglich. Bitte zuerst eine löschen.",
      "Можно сохранить до 8 своих персонажей. Сначала удалите одного.",
      "Vous pouvez enregistrer 8 personnages personnalisés maximum. Supprimez-en un d’abord.",
      "Puedes guardar hasta 8 personajes personalizados. Elimina uno primero.",
      "Puoi salvare fino a 8 personaggi personalizzati. Eliminane prima uno.",
      "Você pode salvar até 8 personagens personalizados. Exclua um primeiro.",
      "사용자 캐릭터는 최대 8개까지 저장할 수 있습니다. 먼저 하나를 삭제하세요."
    ],
    [
      "角色图片总大小已满，请先删除一些图片。",
      "Character image storage is full. Delete some images first.",
      "キャラクター画像の保存容量がいっぱいです。先に画像を削除してください。",
      "Der Speicher für Figurenbilder ist voll. Bitte zuerst einige Bilder löschen.",
      "Хранилище изображений персонажей заполнено. Сначала удалите часть изображений.",
      "Le stockage des images de personnages est plein. Supprimez d’abord quelques images.",
      "El almacenamiento de imágenes de personajes está lleno. Elimina algunas imágenes primero.",
      "Lo spazio per le immagini dei personaggi è esaurito. Elimina prima alcune immagini.",
      "O armazenamento de imagens de personagens está cheio. Exclua algumas imagens primeiro.",
      "캐릭터 이미지 저장 공간이 가득 찼습니다. 먼저 일부 이미지를 삭제하세요."
    ],
    [
      "正在读取角色图片…",
      "Reading character image…",
      "キャラクター画像を読み込み中…",
      "Figurenbild wird gelesen…",
      "Чтение изображения персонажа…",
      "Lecture de l’image du personnage…",
      "Leyendo imagen del personaje…",
      "Lettura dell’immagine del personaggio…",
      "Lendo imagem do personagem…",
      "캐릭터 이미지를 읽는 중…"
    ],
    [
      "已添加并选中：{0}",
      "Added and selected: {0}",
      "追加して選択しました：{0}",
      "Hinzugefügt und ausgewählt: {0}",
      "Добавлен и выбран: {0}",
      "Ajouté et sélectionné : {0}",
      "Añadido y seleccionado: {0}",
      "Aggiunto e selezionato: {0}",
      "Adicionado e selecionado: {0}",
      "추가 및 선택됨: {0}"
    ],
    [
      "{0} 待机参考图已保存。",
      "Saved idle reference image for {0}.",
      "{0}の待機ポーズの参考画像を保存しました。",
      "Referenzbild der Ruhepose für {0} gespeichert.",
      "Референс позы ожидания {0} сохранён.",
      "Référence au repos de {0} enregistrée.",
      "Referencia en reposo de {0} guardada.",
      "Riferimento a riposo di {0} salvato.",
      "Referência em repouso de {0} salva.",
      "{0}의 대기 자세 참고 이미지를 저장했습니다."
    ],
    [
      "{0} 工作参考图已保存。",
      "Saved working reference image for {0}.",
      "{0}の作業ポーズの参考画像を保存しました。",
      "Referenzbild der Arbeitspose für {0} gespeichert.",
      "Референс рабочей позы {0} сохранён.",
      "Référence au travail de {0} enregistrée.",
      "Referencia de trabajo de {0} guardada.",
      "Riferimento al lavoro di {0} salvato.",
      "Referência de trabalho de {0} salva.",
      "{0}의 작업 자세 참고 이미지를 저장했습니다."
    ],
    [
      "删除角色：{0}",
      "Delete character: {0}",
      "キャラクターを削除：{0}",
      "Figur löschen: {0}",
      "Удалить персонажа: {0}",
      "Supprimer le personnage : {0}",
      "Eliminar personaje: {0}",
      "Elimina personaggio: {0}",
      "Excluir personagem: {0}",
      "캐릭터 삭제: {0}"
    ],
    [
      "扩展路径必须是目录",
      "The extension path must be a directory",
      "拡張機能のパスにはフォルダーを指定してください",
      "Der Erweiterungspfad muss ein Verzeichnis sein",
      "Путь расширения должен указывать на каталог",
      "Le chemin de l’extension doit être un dossier",
      "La ruta de la extensión debe ser un directorio",
      "Il percorso dell’estensione deve essere una cartella",
      "O caminho da extensão deve ser um diretório",
      "확장 프로그램 경로는 폴더여야 합니다"
    ],
    [
      "扩展来源必须是目录",
      "The extension source must be a directory",
      "拡張機能のインポート元にはフォルダーを指定してください",
      "Die Erweiterungsquelle muss ein Verzeichnis sein",
      "Источник расширения должен быть каталогом",
      "La source de l’extension doit être un dossier",
      "El origen de la extensión debe ser un directorio",
      "L’origine dell’estensione deve essere una cartella",
      "A origem da extensão deve ser um diretório",
      "확장 프로그램 가져오기 원본은 폴더여야 합니다"
    ],
    [
      "目录需要包含 {0} 文件",
      "The directory must contain a {0} file",
      "フォルダーには{0}ファイルが必要です",
      "Das Verzeichnis muss eine Datei namens {0} enthalten",
      "Каталог должен содержать файл {0}",
      "Le dossier doit contenir un fichier {0}",
      "El directorio debe contener un archivo {0}",
      "La cartella deve contenere un file {0}",
      "O diretório deve conter um arquivo {0}",
      "폴더에 {0} 파일이 있어야 합니다"
    ],
    [
      "截图仅支持 fullPage、clip 和 zoom；整页与局部不能同时使用",
      "Screenshots support only fullPage, clip and zoom; full-page and region capture cannot be combined",
      "スクリーンショットは fullPage、clip、zoom のみ対応し、ページ全体と範囲指定は併用できません",
      "Screenshots unterstützen nur fullPage, clip und zoom; ganze Seite und Ausschnitt können nicht kombiniert werden",
      "Для снимков доступны только fullPage, clip и zoom; всю страницу и область нельзя снимать одновременно",
      "Les captures acceptent uniquement fullPage, clip et zoom ; la page entière et une zone ne peuvent pas être combinées",
      "Las capturas solo admiten fullPage, clip y zoom; no se pueden combinar la página completa y una región",
      "Gli screenshot supportano solo fullPage, clip e zoom; pagina intera e area non possono essere combinati",
      "As capturas aceitam apenas fullPage, clip e zoom; não é possível combinar página inteira e região",
      "스크린샷은 fullPage, clip, zoom만 지원하며 전체 페이지와 영역 캡처를 함께 사용할 수 없습니다"
    ],
    [
      "截图放大倍数必须为 1 到 4",
      "Screenshot zoom must be between 1 and 4",
      "スクリーンショットの拡大率は 1 から 4 の間で指定してください",
      "Der Screenshot-Zoom muss zwischen 1 und 4 liegen",
      "Масштаб снимка должен быть от 1 до 4",
      "Le facteur de zoom de la capture doit être compris entre 1 et 4",
      "El zoom de la captura debe estar entre 1 y 4",
      "Lo zoom dello screenshot deve essere compreso tra 1 e 4",
      "O zoom da captura deve estar entre 1 e 4",
      "스크린샷 확대 배율은 1에서 4 사이여야 합니다"
    ],
    [
      "请先在当前会话使用 browser.open 打开网页（URL 或项目内的 HTML/PDF）",
      "First open a page in this session with browser.open (URL or project HTML/PDF)",
      "先に現在のセッションで browser.open を使いページを開いてください（URL またはプロジェクトの HTML/PDF）",
      "Zuerst mit browser.open eine Seite in dieser Sitzung öffnen (URL oder HTML/PDF im Projekt)",
      "Сначала откройте страницу в этом сеансе через browser.open (URL или HTML/PDF проекта)",
      "Ouvrez d’abord une page dans cette session avec browser.open (URL ou HTML/PDF du projet)",
      "Primero abre una página en esta sesión con browser.open (URL o HTML/PDF del proyecto)",
      "Apri prima una pagina nella sessione con browser.open (URL o HTML/PDF del progetto)",
      "Primeiro, abra uma página nesta sessão com browser.open (URL ou HTML/PDF do projeto)",
      "먼저 현재 세션에서 browser.open으로 페이지를 여세요(URL 또는 프로젝트 HTML/PDF)"
    ],
    [
      "浏览器页面不可用，请重新打开",
      "The browser page is unavailable. Open it again.",
      "ページを利用できません。開き直してください。",
      "Die Webseite ist nicht verfügbar. Öffnen Sie sie erneut.",
      "Страница недоступна. Откройте её снова.",
      "La page est indisponible. Rouvrez-la.",
      "La página no está disponible. Vuelve a abrirla.",
      "La pagina non è disponibile. Riaprila.",
      "A página está indisponível. Abra-a novamente.",
      "페이지를 사용할 수 없습니다. 다시 여세요."
    ],
    [
      "browser · {0} 超时。请检查页面是否已打开并正常加载。",
      "browser · {0} timed out. Check that the page is open and loading correctly.",
      "browser · {0} がタイムアウトしました。ページが正常に開くか確認してください。",
      "browser · {0}: Zeitlimit erreicht. Prüfen Sie, ob die Seite geöffnet ist und korrekt lädt.",
      "browser · {0}: истекло время ожидания. Проверьте, что страница открыта и загружается.",
      "browser · {0} : délai dépassé. Vérifiez que la page est ouverte et se charge correctement.",
      "browser · {0}: tiempo de espera agotado. Comprueba que la página esté abierta y cargue correctamente.",
      "browser · {0}: tempo scaduto. Verifica che la pagina sia aperta e si carichi correttamente.",
      "browser · {0}: tempo limite atingido. Confira se a página está aberta e carrega corretamente.",
      "browser · {0} 시간 초과. 페이지가 열리고 정상적으로 로드되는지 확인하세요."
    ],
    [
      "browser · {0} 超时。操作可能已执行，请先检查当前页面，不要直接重试。",
      "browser · {0} timed out. The action may have happened. Check the page before retrying.",
      "browser · {0} がタイムアウトしました。操作が実行済みの可能性があります。再試行前にページを確認してください。",
      "browser · {0}: Zeitlimit erreicht. Die Aktion wurde möglicherweise ausgeführt. Prüfen Sie die Seite vor einem neuen Versuch.",
      "browser · {0}: истекло время ожидания. Действие могло выполниться. Проверьте страницу перед повтором.",
      "browser · {0} : délai dépassé. L’action a pu avoir lieu. Vérifiez la page avant de réessayer.",
      "browser · {0}: tiempo de espera agotado. La acción puede haberse ejecutado. Comprueba la página antes de reintentar.",
      "browser · {0}: tempo scaduto. L’azione potrebbe essere stata eseguita. Controlla la pagina prima di riprovare.",
      "browser · {0}: tempo limite atingido. A ação pode ter ocorrido. Confira a página antes de tentar de novo.",
      "browser · {0} 시간 초과. 작업이 이미 실행됐을 수 있습니다. 다시 시도하기 전에 페이지를 확인하세요."
    ],
    [
      "网页截图或调试正在进行，请稍后重试",
      "A page capture or debugging session is already in progress. Try again shortly",
      "ページの撮影またはデバッグ中です。しばらくしてから再試行してください",
      "Eine Seitenaufnahme oder ein Debugging-Vorgang läuft bereits. Versuchen Sie es gleich erneut",
      "Уже выполняется снимок страницы или отладка. Повторите попытку позже",
      "Une capture ou une session de débogage est déjà en cours. Réessayez dans un instant",
      "Ya hay una captura o depuración en curso. Vuelve a intentarlo en unos instantes",
      "È già in corso una cattura o una sessione di debug. Riprova tra poco",
      "Uma captura ou sessão de depuração já está em andamento. Tente novamente em instantes",
      "웹페이지 캡처 또는 디버깅이 진행 중입니다. 잠시 후 다시 시도하세요"
    ],
    [
      "截图期间网页已变化，请重试",
      "The page changed during capture. Please try again",
      "撮影中にページが変わりました。再試行してください",
      "Die Webseite hat sich während der Aufnahme geändert. Bitte erneut versuchen",
      "Страница изменилась во время съёмки. Повторите попытку",
      "La page a changé pendant la capture. Veuillez réessayer",
      "La página cambió durante la captura. Vuelve a intentarlo",
      "La pagina è cambiata durante la cattura. Riprova",
      "A página mudou durante a captura. Tente novamente",
      "캡처 중 웹페이지가 변경되었습니다. 다시 시도하세요"
    ],
    [
      "无法读取网页截图范围",
      "Unable to read the page capture bounds",
      "ページの撮影範囲を読み取れません",
      "Der Aufnahmebereich der Webseite konnte nicht gelesen werden",
      "Не удалось определить область снимка страницы",
      "Impossible de lire les limites de capture de la page",
      "No se pudieron leer los límites de captura de la página",
      "Impossibile leggere i limiti di cattura della pagina",
      "Não foi possível ler os limites de captura da página",
      "웹페이지 캡처 범위를 읽을 수 없습니다"
    ],
    [
      "截图 clip 必须位于网页内，使用文档 CSS 像素 x/y/width/height",
      "Screenshot clip must stay within the page, using document CSS pixels for x/y/width/height",
      "スクリーンショットの clip はページ内に収め、x/y/width/height はドキュメントの CSS ピクセルで指定してください",
      "Der Screenshot-Bereich clip muss innerhalb der Webseite liegen; x/y/width/height sind in CSS-Pixeln des Dokuments anzugeben",
      "Область clip должна находиться внутри страницы; x/y/width/height задаются в CSS-пикселях документа",
      "La zone clip doit rester dans la page ; indiquez x/y/width/height en pixels CSS du document",
      "La región clip debe estar dentro de la página; indica x/y/width/height en píxeles CSS del documento",
      "L’area clip deve essere all’interno della pagina; specifica x/y/width/height in pixel CSS del documento",
      "A região clip deve ficar dentro da página; informe x/y/width/height em pixels CSS do documento",
      "스크린샷 clip은 웹페이지 안에 있어야 하며 x/y/width/height는 문서의 CSS 픽셀 단위로 지정해야 합니다"
    ],
    [
      "网页截图范围过大，请使用 clip 局部截图",
      "The page capture area is too large. Use clip to capture a region",
      "ページの撮影範囲が大きすぎます。clip で範囲を指定してください",
      "Der Aufnahmebereich ist zu groß. Verwenden Sie clip für einen Ausschnitt",
      "Область снимка слишком велика. Используйте clip для съёмки участка",
      "La zone de capture est trop grande. Utilisez clip pour capturer une partie de la page",
      "El área de captura es demasiado grande. Usa clip para capturar una región",
      "L’area di cattura è troppo grande. Usa clip per acquisire una parte della pagina",
      "A área de captura é muito grande. Use clip para capturar uma região",
      "웹페이지 캡처 범위가 너무 큽니다. clip으로 영역을 지정하세요"
    ],
    [
      "网页截图为空，请重试",
      "The page screenshot is empty. Please try again",
      "ページのスクリーンショットが空です。再試行してください",
      "Der Screenshot der Webseite ist leer. Bitte erneut versuchen",
      "Снимок страницы пуст. Повторите попытку",
      "La capture de la page est vide. Veuillez réessayer",
      "La captura de la página está vacía. Vuelve a intentarlo",
      "Lo screenshot della pagina è vuoto. Riprova",
      "A captura da página está vazia. Tente novamente",
      "웹페이지 스크린샷이 비어 있습니다. 다시 시도하세요"
    ],
    [
      "网页截图过大，请使用 clip 缩小范围",
      "The page screenshot is too large. Use clip to reduce the capture area",
      "ページのスクリーンショットが大きすぎます。clip で範囲を狭めてください",
      "Der Screenshot der Webseite ist zu groß. Verkleinern Sie den Bereich mit clip",
      "Снимок страницы слишком велик. Уменьшите область с помощью clip",
      "La capture de la page est trop volumineuse. Réduisez la zone avec clip",
      "La captura de la página es demasiado grande. Reduce el área con clip",
      "Lo screenshot della pagina è troppo grande. Riduci l’area con clip",
      "A captura da página é muito grande. Reduza a área com clip",
      "웹페이지 스크린샷이 너무 큽니다. clip으로 범위를 줄이세요"
    ],
    [
      "应用更新",
      "App updates",
      "アプリの更新",
      "App-Updates",
      "Обновления приложения",
      "Mises à jour",
      "Actualizaciones",
      "Aggiornamenti",
      "Atualizações",
      "앱 업데이트"
    ],
    [
      "自动检测最新发布版，后台下载，退出时安装。",
      "Automatically checks for the latest release, downloads in the background, and installs on exit.",
      "最新リリースを自動確認し、バックグラウンドでダウンロードして終了時にインストールします。",
      "Prüft automatisch auf neue Versionen, lädt im Hintergrund herunter und installiert beim Beenden.",
      "Автоматически проверяет новые версии, загружает в фоне и устанавливает при выходе.",
      "Recherche la dernière version, la télécharge en arrière-plan et l’installe à la fermeture.",
      "Busca la última versión, la descarga en segundo plano y la instala al salir.",
      "Cerca la versione più recente, la scarica in background e la installa all’uscita.",
      "Busca a versão mais recente, baixa em segundo plano e instala ao sair.",
      "최신 버전을 자동 확인하고 백그라운드에서 다운로드한 뒤 종료 시 설치합니다."
    ],
    [
      "正在读取更新状态…",
      "Loading update status…",
      "更新状態を読み込み中…",
      "Update-Status wird geladen…",
      "Загрузка состояния обновления…",
      "Chargement de l’état…",
      "Cargando estado…",
      "Caricamento dello stato…",
      "Carregando status…",
      "업데이트 상태 불러오는 중…"
    ],
    [
      "检查更新",
      "Check for updates",
      "更新を確認",
      "Nach Updates suchen",
      "Проверить обновления",
      "Rechercher des mises à jour",
      "Buscar actualizaciones",
      "Verifica aggiornamenti",
      "Verificar atualizações",
      "업데이트 확인"
    ],
    [
      "重启并更新",
      "Restart and update",
      "再起動して更新",
      "Neu starten und aktualisieren",
      "Перезапустить и обновить",
      "Redémarrer et mettre à jour",
      "Reiniciar y actualizar",
      "Riavvia e aggiorna",
      "Reiniciar e atualizar",
      "다시 시작하여 업데이트"
    ],
    [
      "等待自动检查",
      "Waiting for automatic check",
      "自動確認を待機中",
      "Warten auf automatische Prüfung",
      "Ожидание автоматической проверки",
      "En attente de vérification",
      "Esperando comprobación automática",
      "In attesa del controllo automatico",
      "Aguardando verificação automática",
      "자동 확인 대기 중"
    ],
    [
      "正在检查更新…",
      "Checking for updates…",
      "更新を確認中…",
      "Updates werden gesucht…",
      "Проверка обновлений…",
      "Recherche de mises à jour…",
      "Buscando actualizaciones…",
      "Ricerca aggiornamenti…",
      "Verificando atualizações…",
      "업데이트 확인 중…"
    ],
    [
      "发现新版本，准备下载…",
      "New version found; preparing download…",
      "新しいバージョンを検出、ダウンロード準備中…",
      "Neue Version gefunden; Download wird vorbereitet…",
      "Новая версия найдена; подготовка загрузки…",
      "Nouvelle version trouvée, préparation…",
      "Nueva versión encontrada; preparando descarga…",
      "Nuova versione trovata; preparazione download…",
      "Nova versão encontrada; preparando download…",
      "새 버전 발견, 다운로드 준비 중…"
    ],
    [
      "正在下载更新",
      "Downloading update",
      "更新をダウンロード中",
      "Update wird heruntergeladen",
      "Загрузка обновления",
      "Téléchargement de la mise à jour",
      "Descargando actualización",
      "Download aggiornamento",
      "Baixando atualização",
      "업데이트 다운로드 중"
    ],
    [
      "正在下载更新 · {0}%",
      "Downloading update · {0}%",
      "更新をダウンロード中 · {0}%",
      "Update wird heruntergeladen · {0}%",
      "Загрузка обновления · {0}%",
      "Téléchargement · {0}%",
      "Descargando actualización · {0}%",
      "Download aggiornamento · {0}%",
      "Baixando atualização · {0}%",
      "업데이트 다운로드 중 · {0}%"
    ],
    [
      "任务结束后自动重启更新",
      "Will restart and update when tasks finish",
      "タスク完了後に再起動して更新",
      "Neustart und Update nach Aufgabenende",
      "Перезапуск и обновление после завершения задач",
      "Redémarrage après les tâches",
      "Se reiniciará al terminar las tareas",
      "Riavvio al termine delle attività",
      "Reiniciará após concluir as tarefas",
      "작업 완료 후 다시 시작하여 업데이트"
    ],
    [
      "更新已就绪",
      "Update ready",
      "更新の準備完了",
      "Update bereit",
      "Обновление готово",
      "Mise à jour prête",
      "Actualización lista",
      "Aggiornamento pronto",
      "Atualização pronta",
      "업데이트 준비 완료"
    ],
    [
      "已是最新发布版",
      "Latest release installed",
      "最新リリースです",
      "Neueste Version installiert",
      "Установлена последняя версия",
      "Dernière version installée",
      "Última versión instalada",
      "Ultima versione installata",
      "Versão mais recente instalada",
      "최신 버전이 설치됨"
    ],
    [
      "自动更新不可用",
      "Automatic updates unavailable",
      "自動更新は利用できません",
      "Automatische Updates nicht verfügbar",
      "Автообновление недоступно",
      "Mises à jour automatiques indisponibles",
      "Actualizaciones automáticas no disponibles",
      "Aggiornamenti automatici non disponibili",
      "Atualizações automáticas indisponíveis",
      "자동 업데이트를 사용할 수 없음"
    ],
    [
      "更新失败，请重试",
      "Update failed; please retry",
      "更新に失敗しました。再試行してください",
      "Update fehlgeschlagen; bitte erneut versuchen",
      "Обновление не удалось; повторите попытку",
      "Échec de mise à jour ; réessayez",
      "Actualización fallida; reinténtalo",
      "Aggiornamento non riuscito; riprova",
      "Falha na atualização; tente novamente",
      "업데이트 실패, 다시 시도하세요"
    ],
    [
      "开发模式或环境变量已禁用更新",
      "Updates disabled by development mode or environment",
      "開発モードまたは環境変数により更新が無効です",
      "Updates durch Entwicklungsmodus oder Umgebung deaktiviert",
      "Обновления отключены режимом разработки или окружением",
      "Mises à jour désactivées en mode développement ou par l’environnement",
      "Actualizaciones desactivadas por el modo de desarrollo o el entorno",
      "Aggiornamenti disabilitati in sviluppo o dall’ambiente",
      "Atualizações desativadas no modo de desenvolvimento ou pelo ambiente",
      "개발 모드 또는 환경 변수로 업데이트가 비활성화됨"
    ],
    [
      "创建角色",
      "Create a Character",
      "キャラクターを作成",
      "Charakter erstellen",
      "Создание персонажа",
      "Créer un personnage",
      "Crear un personaje",
      "Crea un personaggio",
      "Criar um personagem",
      "캐릭터 만들기"
    ],
    [
      "制作和管理坐在输入框上的角色。",
      "Create and manage characters that sit on your message box.",
      "入力欄に座るキャラクターを作成・管理します。",
      "Erstelle und verwalte Charaktere für das Eingabefeld.",
      "Создавайте и управляйте персонажами над полем ввода.",
      "Créez et gérez les personnages assis sur votre zone de saisie.",
      "Crea y administra los personajes que se sientan sobre el cuadro de entrada.",
      "Crea e gestisci i personaggi seduti sul campo di scrittura.",
      "Crie e gerencie personagens que ficam sobre a caixa de mensagem.",
      "입력창 위에 앉는 캐릭터를 만들고 관리하세요."
    ],
    [
      "新建",
      "New",
      "新規",
      "Neu",
      "Создать",
      "Nouveau",
      "Nuevo",
      "Nuovo",
      "Novo",
      "새로 만들기"
    ],
    [
      "角色列表",
      "Character library",
      "キャラクター一覧",
      "Charakterbibliothek",
      "Библиотека персонажей",
      "Bibliothèque de personnages",
      "Biblioteca de personajes",
      "Raccolta dei personaggi",
      "Biblioteca de personagens",
      "캐릭터 라이브러리"
    ],
    [
      "还没有角色。点击「新建」开始制作。",
      "No characters yet. Select New to create one.",
      "キャラクターがいません。「新規」を選んで作成します。",
      "Noch keine Charaktere. Wähle „Neu“, um einen zu erstellen.",
      "Персонажей пока нет. Нажмите «Создать».",
      "Aucun personnage. Sélectionnez « Nouveau » pour en créer un.",
      "Aún no hay personajes. Pulsa «Nuevo» para crear uno.",
      "Nessun personaggio. Seleziona «Nuovo» per crearne uno.",
      "Nenhum personagem. Selecione “Novo” para criar um.",
      "아직 캐릭터가 없습니다. ‘새로 만들기’를 선택하세요."
    ],
    [
      "恢复内置角色",
      "Restore built-in characters",
      "内蔵キャラクターを復元",
      "Integrierte Charaktere wiederherstellen",
      "Восстановить встроенных персонажей",
      "Restaurer les personnages intégrés",
      "Restaurar personajes integrados",
      "Ripristina i personaggi integrati",
      "Restaurar personagens integrados",
      "기본 캐릭터 복원"
    ],
    [
      "编辑角色",
      "Edit character",
      "キャラクターを編集",
      "Charakter bearbeiten",
      "Изменить персонажа",
      "Modifier le personnage",
      "Editar personaje",
      "Modifica personaggio",
      "Editar personagem",
      "캐릭터 편집"
    ],
    [
      "编辑角色：{0}",
      "Edit character: {0}",
      "キャラクターを編集：{0}",
      "Charakter bearbeiten: {0}",
      "Изменить персонажа: {0}",
      "Modifier le personnage : {0}",
      "Editar personaje: {0}",
      "Modifica personaggio: {0}",
      "Editar personagem: {0}",
      "캐릭터 편집: {0}"
    ],
    [
      "删除角色：{0}",
      "Delete character: {0}",
      "キャラクターを削除：{0}",
      "Charakter löschen: {0}",
      "Удалить персонажа: {0}",
      "Supprimer le personnage : {0}",
      "Eliminar personaje: {0}",
      "Elimina personaggio: {0}",
      "Excluir personagem: {0}",
      "캐릭터 삭제: {0}"
    ],
    [
      "请输入角色名字",
      "Enter a character name",
      "キャラクター名を入力してください",
      "Gib einen Charakternamen ein",
      "Введите имя персонажа",
      "Saisissez le nom du personnage",
      "Introduce un nombre para el personaje",
      "Inserisci il nome del personaggio",
      "Digite um nome para o personagem",
      "캐릭터 이름을 입력하세요"
    ],
    [
      "删除角色？",
      "Delete character?",
      "キャラクターを削除しますか？",
      "Charakter löschen?",
      "Удалить персонажа?",
      "Supprimer le personnage ?",
      "¿Eliminar personaje?",
      "Eliminare il personaggio?",
      "Excluir personagem?",
      "캐릭터를 삭제할까요?"
    ],
    [
      "“{0}”将从目录移除，可恢复内置角色。",
      "“{0}” will be removed from the library. You can restore built-in characters.",
      "「{0}」は一覧から削除されます。内蔵キャラクターは復元できます。",
      "„{0}“ wird aus der Bibliothek entfernt. Integrierte Charaktere kannst du wiederherstellen.",
      "«{0}» будет удалён из библиотеки. Встроенных персонажей можно восстановить.",
      "« {0} » sera retiré de la bibliothèque. Les personnages intégrés peuvent être restaurés.",
      "«{0}» se quitará de la biblioteca. Puedes restaurar los personajes integrados.",
      "«{0}» sarà rimosso dalla raccolta. Puoi ripristinare i personaggi integrati.",
      "“{0}” será removido da biblioteca. Você pode restaurar personagens integrados.",
      "‘{0}’이(가) 목록에서 제거됩니다. 기본 캐릭터는 복원할 수 있습니다."
    ],
    [
      "“{0}”及其姿态素材将从本机删除。",
      "“{0}” and its pose images will be deleted from this device.",
      "「{0}」とポーズ画像がこの端末から削除されます。",
      "„{0}“ und seine Posenbilder werden von diesem Gerät gelöscht.",
      "«{0}» и изображения его поз будут удалены с этого устройства.",
      "« {0} » et ses images de poses seront supprimés de cet appareil.",
      "«{0}» y sus imágenes de poses se eliminarán de este dispositivo.",
      "«{0}» e le immagini delle sue pose verranno eliminati da questo dispositivo.",
      "“{0}” e as imagens de suas poses serão excluídos deste dispositivo.",
      "‘{0}’와(과) 자세 이미지가 이 기기에서 삭제됩니다."
    ],
    [
      "程序内设计",
      "In-app Design",
      "アプリ内デザイン",
      "Design in der App",
      "Дизайн в приложении",
      "Conception dans l’application",
      "Diseño en la aplicación",
      "Progettazione nell’app",
      "Design no aplicativo",
      "앱 내 디자인"
    ],
    [
      "需要处理",
      "Needs attention",
      "対応が必要",
      "Handlungsbedarf",
      "Требуется внимание",
      "À vérifier",
      "Requiere atención",
      "Da verificare",
      "Requer atenção",
      "확인 필요"
    ],
    [
      "制作进度",
      "Creation progress",
      "作成の進捗",
      "Fortschritt",
      "Ход создания",
      "Progression",
      "Progreso",
      "Avanzamento",
      "Progresso",
      "제작 진행 상황"
    ],
    [
      "添加照片",
      "Add photos",
      "画像を追加",
      "Bilder hinzufügen",
      "Добавить фото",
      "Ajouter des images",
      "Añadir imágenes",
      "Aggiungi immagini",
      "Adicionar imagens",
      "이미지 추가"
    ],
    [
      "填写要求",
      "Add details",
      "要望を入力",
      "Details hinzufügen",
      "Указать детали",
      "Préciser la demande",
      "Añadir detalles",
      "Aggiungi dettagli",
      "Adicionar detalhes",
      "요구 사항 입력"
    ],
    [
      "制作角色",
      "Create character",
      "キャラクターを作成",
      "Charakter erstellen",
      "Создать персонажа",
      "Créer le personnage",
      "Crear personaje",
      "Crea il personaggio",
      "Criar personagem",
      "캐릭터 만들기"
    ],
    [
      "等待你的回复",
      "Waiting for your reply",
      "返信を待っています",
      "Wartet auf deine Antwort",
      "Ожидается ваш ответ",
      "En attente de votre réponse",
      "Esperando tu respuesta",
      "In attesa della tua risposta",
      "Aguardando sua resposta",
      "답변을 기다리는 중"
    ],
    [
      "角色已保存",
      "Character saved",
      "キャラクターを保存しました",
      "Charakter gespeichert",
      "Персонаж сохранён",
      "Personnage enregistré",
      "Personaje guardado",
      "Personaggio salvato",
      "Personagem salvo",
      "캐릭터 저장 완료"
    ],
    [
      "照片",
      "Photos",
      "画像",
      "Bilder",
      "Фото",
      "Images",
      "Imágenes",
      "Immagini",
      "Imagens",
      "이미지"
    ],
    [
      "用自己的照片，为输入框制作一个角色。",
      "Use your own images to make a character for the message box.",
      "手持ちの画像で入力欄のキャラクターを作成できます。",
      "Erstelle aus deinen eigenen Bildern einen Charakter für das Eingabefeld.",
      "Создайте персонажа для поля ввода из своих изображений.",
      "Utilisez vos images pour créer un personnage pour la zone de saisie.",
      "Usa tus imágenes para crear un personaje para el cuadro de entrada.",
      "Usa le tue immagini per creare un personaggio per il campo di scrittura.",
      "Use suas imagens para criar um personagem para a caixa de mensagem.",
      "내 이미지로 메시지 입력창의 캐릭터를 만들어 보세요."
    ],
    [
      "上传角色全身照",
      "Upload full-body images",
      "全身画像をアップロード",
      "Ganzkörperbilder hochladen",
      "Загрузите изображения в полный рост",
      "Importer des images en pied",
      "Sube imágenes de cuerpo entero",
      "Carica immagini a figura intera",
      "Envie imagens de corpo inteiro",
      "캐릭터 전신 이미지 업로드"
    ],
    [
      "可上传多张。照片会显示编号和文件名，你可以告诉 AI「2 号是工作姿态」。",
      "Add several images with their numbers and filenames. You can tell the AI “#2 is the working pose.”",
      "複数枚を追加できます。番号とファイル名が表示されます。「2番は作業中のポーズ」と AI に伝えられます。",
      "Du kannst mehrere Bilder hinzufügen. Nummer und Dateiname werden angezeigt. Sage der KI etwa: „Nr. 2 ist die Arbeitspose.“",
      "Можно добавить несколько изображений. У каждого есть номер и имя файла. Например, скажите ИИ: «№ 2 — рабочая поза».",
      "Ajoutez plusieurs images, avec leur numéro et leur nom de fichier. Dites par exemple à l’IA : « Le nº 2 est la pose de travail. »",
      "Puedes añadir varias imágenes. Se mostrará su número y nombre de archivo. Dile a la IA: «La n.º 2 es la pose de trabajo».",
      "Puoi aggiungere più immagini. Verranno mostrati numero e nome del file. Per esempio, di’ all’IA: «La n. 2 è la posa di lavoro».",
      "Adicione várias imagens. Cada uma exibe número e nome do arquivo. Diga à IA: “Nº 2 é a pose de trabalho”.",
      "여러 이미지를 추가하면 번호와 파일명이 표시됩니다. AI에게 ‘2번은 작업 자세’라고 알려줄 수 있습니다."
    ],
    [
      "支持的姿态",
      "Supported poses",
      "対応するポーズ",
      "Unterstützte Posen",
      "Поддерживаемые позы",
      "Poses prises en charge",
      "Poses disponibles",
      "Pose supportate",
      "Poses disponíveis",
      "지원하는 자세"
    ],
    [
      "待机 / 坐姿",
      "Idle / seated",
      "待機 / 座る",
      "Ruhe / sitzend",
      "Покой / сидя",
      "Repos / assis",
      "Reposo / sentado",
      "Riposo / seduto",
      "Repouso / sentado",
      "대기 / 앉기"
    ],
    [
      "未标注姿态",
      "Unassigned pose",
      "ポーズ未指定",
      "Pose nicht zugewiesen",
      "Поза не указана",
      "Pose non attribuée",
      "Pose sin asignar",
      "Posa non assegnata",
      "Pose não atribuída",
      "자세 미지정"
    ],
    [
      "照片 {0} 的姿态",
      "Pose for image {0}",
      "画像 {0} のポーズ",
      "Pose für Bild {0}",
      "Поза на изображении {0}",
      "Pose de l’image {0}",
      "Pose de la imagen {0}",
      "Posa dell’immagine {0}",
      "Pose da imagem {0}",
      "이미지 {0}의 자세"
    ],
    [
      "选择全身照",
      "Choose images",
      "全身画像を選択",
      "Bilder auswählen",
      "Выбрать изображения",
      "Choisir des images",
      "Elegir imágenes",
      "Scegli immagini",
      "Selecionar imagens",
      "전신 이미지 선택"
    ],
    [
      "输入你的要求",
      "Describe what you want",
      "希望を入力",
      "Beschreibe deine Wünsche",
      "Опишите пожелания",
      "Décrivez votre demande",
      "Describe lo que quieres",
      "Descrivi ciò che desideri",
      "Descreva o que deseja",
      "요구 사항 입력"
    ],
    [
      "在下方输入框写下名字、照片对应的姿态，以及你想保留的细节。",
      "In the box below, enter a name, which image goes with each pose, and any details to keep.",
      "下の入力欄に名前、画像ごとのポーズ、残したい特徴を書きます。",
      "Gib unten einen Namen, die Zuordnung der Bilder zu den Posen und Details an, die erhalten bleiben sollen.",
      "В поле ниже укажите имя, соответствие изображений позам и детали, которые нужно сохранить.",
      "Indiquez ci-dessous le nom, la pose de chaque image et les détails à conserver.",
      "Escribe abajo el nombre, la pose de cada imagen y los detalles que quieras conservar.",
      "Scrivi qui sotto il nome, le pose associate alle immagini e i dettagli da conservare.",
      "Digite abaixo um nome, a pose de cada imagem e os detalhes que deseja manter.",
      "아래 입력창에 이름, 이미지별 자세, 유지할 세부 사항을 적어 주세요."
    ],
    [
      "等待",
      "Wait",
      "待つ",
      "Warten",
      "Подождите",
      "Patientez",
      "Espera",
      "Attendi",
      "Aguarde",
      "기다리기"
    ],
    [
      "主模型会分析照片、裁出头像并整理姿态；需要确认时会在这里提问。",
      "Your main model analyzes the images to prepare poses and a portrait. It will ask here if it needs clarification.",
      "メインモデルが画像を分析し、顔画像とポーズを整えます。確認が必要な場合はここで質問します。",
      "Dein Hauptmodell analysiert die Bilder und bereitet Posen und ein Porträt vor. Rückfragen erscheinen hier.",
      "Основная модель изучит изображения, подготовит портрет и позы и задаст здесь вопросы при необходимости.",
      "Le modèle principal analyse les images pour préparer les poses et le portrait. Ses questions apparaîtront ici si nécessaire.",
      "El modelo principal analizará las imágenes para preparar las poses y el retrato. Si tiene dudas, te preguntará aquí.",
      "Il modello principale analizza le immagini per preparare pose e ritratto. Se servono chiarimenti, te li chiederà qui.",
      "O modelo principal analisa as imagens para preparar as poses e o retrato. Se precisar de detalhes, perguntará aqui.",
      "기본 모델이 이미지를 분석해 자세와 프로필 이미지를 준비합니다. 확인이 필요하면 이곳에서 질문합니다."
    ],
    [
      "已上传全身照",
      "Uploaded full-body images",
      "アップロード済みの全身画像",
      "Hochgeladene Ganzkörperbilder",
      "Загруженные изображения в полный рост",
      "Images en pied importées",
      "Imágenes de cuerpo entero subidas",
      "Immagini a figura intera caricate",
      "Imagens de corpo inteiro enviadas",
      "업로드한 전신 이미지"
    ],
    [
      "角色制作要求",
      "Character instructions",
      "キャラクターの要望",
      "Anweisungen zum Charakter",
      "Пожелания к персонажу",
      "Consignes pour le personnage",
      "Instrucciones del personaje",
      "Istruzioni per il personaggio",
      "Instruções do personagem",
      "캐릭터 제작 요청"
    ],
    [
      "描述角色，或告诉 AI 每张照片的姿态…",
      "Describe the character or tell the AI which pose each image shows…",
      "キャラクターや画像ごとのポーズを AI に伝える…",
      "Beschreibe den Charakter oder ordne die Bilder den Posen zu…",
      "Опишите персонажа или укажите позу на каждом изображении…",
      "Décrivez le personnage ou précisez la pose de chaque image à l’IA…",
      "Describe el personaje o indica a la IA la pose de cada imagen…",
      "Descrivi il personaggio o indica all’IA la posa di ogni immagine…",
      "Descreva o personagem ou informe à IA a pose de cada imagem…",
      "캐릭터를 설명하거나 이미지별 자세를 AI에게 알려 주세요…"
    ],
    [
      "回复主模型…",
      "Reply to your main model…",
      "メインモデルに返信…",
      "Antworte deinem Hauptmodell…",
      "Ответьте основной модели…",
      "Répondez au modèle principal…",
      "Responde al modelo principal…",
      "Rispondi al modello principale…",
      "Responda ao modelo principal…",
      "기본 모델에 답하기…"
    ],
    [
      "提交时，照片会发送给你配置的主模型。",
      "Submitting sends the images to your configured main model.",
      "送信すると、設定したメインモデルに画像が送られます。",
      "Beim Absenden gehen die Bilder an dein konfiguriertes Hauptmodell.",
      "При отправке изображения передаются настроенной основной модели.",
      "L’envoi transmet les images au modèle principal configuré.",
      "Al enviar, las imágenes se compartirán con el modelo principal configurado.",
      "Con l’invio le immagini vengono trasmesse al modello principale configurato.",
      "Ao enviar, as imagens serão encaminhadas ao modelo principal configurado.",
      "제출하면 설정한 기본 모델로 이미지가 전송됩니다."
    ],
    [
      "返回设置",
      "Back to Settings",
      "設定へ戻る",
      "Zurück zu den Einstellungen",
      "Назад к настройкам",
      "Retour aux paramètres",
      "Volver a Ajustes",
      "Torna alle impostazioni",
      "Voltar às configurações",
      "설정으로 돌아가기"
    ],
    [
      "提交角色要求",
      "Submit character instructions",
      "キャラクターの要望を送信",
      "Charakteranweisungen senden",
      "Отправить пожелания",
      "Envoyer les consignes",
      "Enviar instrucciones",
      "Invia le istruzioni",
      "Enviar instruções",
      "캐릭터 요청 제출"
    ],
    [
      "移除照片 {0}",
      "Remove image {0}",
      "画像 {0} を削除",
      "Bild {0} entfernen",
      "Убрать изображение {0}",
      "Retirer l’image {0}",
      "Quitar imagen {0}",
      "Rimuovi l’immagine {0}",
      "Remover imagem {0}",
      "이미지 {0} 제거"
    ],
    [
      "正在读取照片…",
      "Reading images…",
      "画像を読み込み中…",
      "Bilder werden gelesen…",
      "Чтение изображений…",
      "Lecture des images…",
      "Leyendo imágenes…",
      "Lettura delle immagini…",
      "Lendo imagens…",
      "이미지를 읽는 중…"
    ],
    [
      "有照片无法读取。请选择不超过 12 MB 的 PNG、JPG 或 WEBP。",
      "Some images could not be read. Choose PNG, JPG or WEBP files up to 12 MB.",
      "読み込めない画像があります。12 MB 以下の PNG、JPG、WEBP を選んでください。",
      "Einige Bilder konnten nicht gelesen werden. Wähle PNG, JPG oder WEBP bis 12 MB.",
      "Не удалось прочитать часть изображений. Выберите PNG, JPG или WEBP размером до 12 МБ.",
      "Certaines images sont illisibles. Choisissez des fichiers PNG, JPG ou WEBP de 12 Mo maximum.",
      "No se pudieron leer algunas imágenes. Elige archivos PNG, JPG o WEBP de hasta 12 MB.",
      "Alcune immagini non sono leggibili. Scegli file PNG, JPG o WEBP fino a 12 MB.",
      "Não foi possível ler algumas imagens. Selecione arquivos PNG, JPG ou WEBP de até 12 MB.",
      "일부 이미지를 읽을 수 없습니다. 최대 12MB인 PNG, JPG 또는 WEBP 파일을 선택하세요."
    ],
    [
      "每次可使用 6 张全身照。",
      "Use up to 6 full-body images per character.",
      "キャラクターごとに全身画像を 6 枚まで使用できます。",
      "Verwende bis zu 6 Ganzkörperbilder pro Charakter.",
      "Можно использовать до 6 изображений на персонажа.",
      "Utilisez jusqu’à 6 images en pied par personnage.",
      "Usa hasta 6 imágenes de cuerpo entero por personaje.",
      "Usa fino a 6 immagini a figura intera per personaggio.",
      "Use até 6 imagens de corpo inteiro por personagem.",
      "캐릭터당 전신 이미지를 최대 6장 사용할 수 있습니다."
    ],
    [
      "主模型正在分析照片…",
      "The main model is analyzing the images…",
      "メインモデルが画像を分析中…",
      "Das Hauptmodell analysiert die Bilder…",
      "Основная модель анализирует изображения…",
      "Le modèle principal analyse les images…",
      "El modelo principal está analizando las imágenes…",
      "Il modello principale sta analizzando le immagini…",
      "O modelo principal está analisando as imagens…",
      "기본 모델이 이미지를 분석하는 중…"
    ],
    [
      "正在整理姿态和头像…",
      "Preparing poses and portrait…",
      "ポーズと顔画像を準備中…",
      "Posen und Porträt werden vorbereitet…",
      "Подготовка поз и портрета…",
      "Préparation des poses et du portrait…",
      "Preparando las poses y el retrato…",
      "Preparazione delle pose e del ritratto…",
      "Preparando poses e retrato…",
      "자세와 프로필 이미지를 준비하는 중…"
    ],
    [
      "正在保存角色…",
      "Saving character…",
      "キャラクターを保存中…",
      "Charakter wird gespeichert…",
      "Сохранение персонажа…",
      "Enregistrement du personnage…",
      "Guardando personaje…",
      "Salvataggio del personaggio…",
      "Salvando personagem…",
      "캐릭터를 저장하는 중…"
    ],
    [
      "我做完了所有任务，正在返回中……",
      "I’ve finished everything. Returning…",
      "すべて完了しました。戻ります…",
      "Alles erledigt. Gleich geht es zurück…",
      "Всё готово. Возвращаюсь…",
      "Tout est prêt. Retour en cours…",
      "He terminado todo. Volviendo…",
      "Ho finito tutto. Ritorno in corso…",
      "Terminei tudo. Voltando…",
      "모든 작업을 마쳤어요. 돌아가는 중…"
    ],
    [
      "停止自动返回",
      "Stop auto-return",
      "自動で戻るのを停止",
      "Automatische Rückkehr stoppen",
      "Отменить автоматический возврат",
      "Arrêter le retour automatique",
      "Detener el regreso automático",
      "Interrompi il ritorno automatico",
      "Parar retorno automático",
      "자동 돌아가기 중지"
    ],
    [
      "角色已保存。已停止自动返回。",
      "Character saved. Auto-return stopped.",
      "キャラクターを保存しました。自動で戻るのを停止しました。",
      "Charakter gespeichert. Automatische Rückkehr gestoppt.",
      "Персонаж сохранён. Автоматический возврат отменён.",
      "Personnage enregistré. Retour automatique arrêté.",
      "Personaje guardado. Se detuvo el regreso automático.",
      "Personaggio salvato. Ritorno automatico interrotto.",
      "Personagem salvo. Retorno automático interrompido.",
      "캐릭터를 저장했습니다. 자동 돌아가기를 중지했습니다."
    ],
    [
      "返回角色目录",
      "Back to Character Library",
      "キャラクター一覧へ戻る",
      "Zurück zur Charakterbibliothek",
      "Вернуться в библиотеку персонажей",
      "Retour à la bibliothèque de personnages",
      "Volver a la biblioteca de personajes",
      "Torna alla raccolta dei personaggi",
      "Voltar à biblioteca de personagens",
      "캐릭터 라이브러리로 돌아가기"
    ],
    [
      "请先配置并启用主模型。",
      "Configure and enable a main model first.",
      "先にメインモデルを設定して有効にしてください。",
      "Richte zuerst ein Hauptmodell ein und aktiviere es.",
      "Сначала настройте и включите основную модель.",
      "Configurez et activez d’abord un modèle principal.",
      "Primero configura y activa un modelo principal.",
      "Prima configura e attiva un modello principale.",
      "Primeiro configure e ative um modelo principal.",
      "먼저 기본 모델을 구성하고 활성화하세요."
    ],
    [
      "当前主模型不支持图片输入。请在模型设置中选择支持图片的主模型。",
      "The current main model can’t accept images. Choose an image-capable main model in Model settings.",
      "現在のメインモデルは画像入力に対応していません。モデル設定から画像対応のモデルを選んでください。",
      "Das aktuelle Hauptmodell unterstützt keine Bilder. Wähle in den Modelleinstellungen ein bildfähiges Hauptmodell.",
      "Текущая основная модель не принимает изображения. Выберите в настройках модель с поддержкой изображений.",
      "Le modèle principal actuel n’accepte pas les images. Choisissez un modèle compatible dans les paramètres des modèles.",
      "El modelo principal actual no acepta imágenes. Elige uno compatible en los ajustes de modelos.",
      "Il modello principale attuale non accetta immagini. Scegline uno compatibile nelle impostazioni dei modelli.",
      "O modelo principal atual não aceita imagens. Escolha um modelo compatível nas configurações de modelos.",
      "현재 기본 모델은 이미지 입력을 지원하지 않습니다. 모델 설정에서 이미지를 지원하는 기본 모델을 선택하세요."
    ],
    [
      "请检查照片和角色要求后重试。",
      "Check the images and instructions, then try again.",
      "画像と要望を確認してから再試行してください。",
      "Prüfe die Bilder und Anweisungen und versuche es erneut.",
      "Проверьте изображения и пожелания и повторите попытку.",
      "Vérifiez les images et les consignes, puis réessayez.",
      "Revisa las imágenes y las instrucciones e inténtalo de nuevo.",
      "Controlla immagini e istruzioni, quindi riprova.",
      "Verifique as imagens e instruções e tente novamente.",
      "이미지와 제작 요청을 확인한 후 다시 시도하세요."
    ],
    [
      "主模型返回的素材方案无效，请补充说明后重试。",
      "The model returned an invalid design plan. Add more detail and try again.",
      "メインモデルの素材プランが無効です。説明を追加して再試行してください。",
      "Der Entwurf des Hauptmodells war ungültig. Ergänze Details und versuche es erneut.",
      "Модель вернула некорректный план. Добавьте подробности и попробуйте снова.",
      "Le plan du modèle principal n’est pas valide. Ajoutez des précisions et réessayez.",
      "El modelo devolvió un plan no válido. Añade detalles e inténtalo de nuevo.",
      "Il modello ha restituito un piano non valido. Aggiungi dettagli e riprova.",
      "O modelo retornou um plano inválido. Acrescente detalhes e tente novamente.",
      "기본 모델이 잘못된 제작 계획을 반환했습니다. 설명을 보충한 후 다시 시도하세요."
    ],
    [
      "无法连接主模型或生成方案，请重试。",
      "Could not reach the main model or generate a plan. Try again.",
      "メインモデルに接続できないか、プランを生成できませんでした。再試行してください。",
      "Das Hauptmodell konnte nicht erreicht oder kein Entwurf erstellt werden. Versuche es erneut.",
      "Не удалось подключиться к основной модели или получить план. Повторите попытку.",
      "Impossible de joindre le modèle principal ou de générer un plan. Réessayez.",
      "No se pudo contactar con el modelo principal o generar un plan. Inténtalo de nuevo.",
      "Impossibile contattare il modello principale o generare un piano. Riprova.",
      "Não foi possível acessar o modelo principal ou gerar um plano. Tente novamente.",
      "기본 모델에 연결하거나 제작 계획을 만들 수 없습니다. 다시 시도하세요."
    ],
    [
      "无法制作角色素材，请说明角色在照片中的位置或换一张图片。",
      "Could not prepare the character. Describe where it is in the image or replace the image.",
      "素材を作成できませんでした。画像の中でキャラクターの位置を説明するか、画像を差し替えてください。",
      "Der Charakter konnte nicht vorbereitet werden. Beschreibe seine Position im Bild oder wähle ein anderes Bild.",
      "Не удалось подготовить персонажа. Опишите его положение в кадре или замените изображение.",
      "Impossible de préparer le personnage. Précisez sa position dans l’image ou remplacez l’image.",
      "No se pudo preparar el personaje. Indica dónde está en la imagen o sustitúyela.",
      "Impossibile preparare il personaggio. Indica dove si trova nell’immagine o sostituiscila.",
      "Não foi possível preparar o personagem. Indique onde ele está na imagem ou substitua a imagem.",
      "캐릭터 소재를 만들 수 없습니다. 이미지에서 캐릭터의 위치를 설명하거나 다른 이미지를 사용하세요."
    ],
    [
      "未能保存角色，请检查本机存储后重试。",
      "Could not save the character. Check local storage and try again.",
      "キャラクターを保存できませんでした。端末のストレージを確認して再試行してください。",
      "Der Charakter konnte nicht gespeichert werden. Prüfe den lokalen Speicher und versuche es erneut.",
      "Не удалось сохранить персонажа. Проверьте локальное хранилище и повторите попытку.",
      "Impossible d’enregistrer le personnage. Vérifiez le stockage local et réessayez.",
      "No se pudo guardar el personaje. Comprueba el almacenamiento local e inténtalo de nuevo.",
      "Impossibile salvare il personaggio. Controlla lo spazio locale e riprova.",
      "Não foi possível salvar o personagem. Verifique o armazenamento local e tente novamente.",
      "캐릭터를 저장할 수 없습니다. 로컬 저장 공간을 확인한 후 다시 시도하세요."
    ],
    [
      "创建请求超时，请重试。",
      "The creation request timed out. Try again.",
      "作成リクエストがタイムアウトしました。再試行してください。",
      "Zeitlimit für die Erstellung überschritten. Versuche es erneut.",
      "Время ожидания истекло. Повторите попытку.",
      "La demande de création a expiré. Réessayez.",
      "La solicitud de creación agotó el tiempo de espera. Inténtalo de nuevo.",
      "La richiesta di creazione è scaduta. Riprova.",
      "A solicitação de criação expirou. Tente novamente.",
      "제작 요청 시간이 초과되었습니다. 다시 시도하세요."
    ],
    [
      "上一条创建请求还在结束，请稍后重试。",
      "The previous request is still closing. Try again shortly.",
      "前のリクエストを終了しています。少し待って再試行してください。",
      "Die vorherige Anfrage wird noch beendet. Versuche es gleich erneut.",
      "Предыдущий запрос ещё завершается. Повторите попытку чуть позже.",
      "La demande précédente est en cours de clôture. Réessayez dans un instant.",
      "La solicitud anterior sigue cerrándose. Inténtalo de nuevo en breve.",
      "La richiesta precedente è ancora in chiusura. Riprova tra poco.",
      "A solicitação anterior ainda está sendo encerrada. Tente novamente em instantes.",
      "이전 요청을 종료하는 중입니다. 잠시 후 다시 시도하세요."
    ],
    [
      "已停止创建请求。",
      "Creation stopped.",
      "作成リクエストを停止しました。",
      "Erstellung gestoppt.",
      "Создание остановлено.",
      "Création arrêtée.",
      "Creación detenida.",
      "Creazione interrotta.",
      "Criação interrompida.",
      "제작 요청을 중지했습니다."
    ],
    [
      "未安装的姿态会回退到已有姿态。",
      "Unavailable poses use an installed pose instead.",
      "未登録のポーズには登録済みのポーズが使われます。",
      "Für nicht verfügbare Posen wird eine installierte Pose verwendet.",
      "Если нужной позы нет, используется одна из доступных.",
      "Une pose installée remplace les poses indisponibles.",
      "Se usará una pose instalada si la elegida no está disponible.",
      "Se una posa non è disponibile, ne verrà usata una installata.",
      "Uma pose instalada substitui as poses indisponíveis.",
      "사용할 수 없는 자세는 설치된 자세로 대체됩니다."
    ],
    [
      "自动检查安装包更新；下载和安装分别确认。",
      "Automatically checks for new installers. Downloading and installing each require confirmation.",
      "新しいインストーラーを自動で確認します。ダウンロードとインストールはそれぞれ確認が必要です。",
      "Neue Installationspakete werden automatisch gesucht. Download und Installation werden getrennt bestätigt.",
      "Приложение само проверяет наличие установщика. Загрузка и установка требуют отдельных подтверждений.",
      "Recherche automatique de nouveaux installeurs. Le téléchargement et l’installation sont confirmés séparément.",
      "Se buscan instaladores automáticamente. La descarga y la instalación se confirman por separado.",
      "Ricerca automatica di nuovi programmi di installazione. Download e installazione richiedono conferme separate.",
      "Verifica novos instaladores automaticamente. O download e a instalação exigem confirmações separadas.",
      "새 설치 프로그램을 자동으로 확인합니다. 다운로드와 설치는 각각 확인해야 합니다."
    ],
    [
      "发现可下载的更新",
      "Update available",
      "更新を利用できます",
      "Update verfügbar",
      "Доступно обновление",
      "Mise à jour disponible",
      "Actualización disponible",
      "Aggiornamento disponibile",
      "Atualização disponível",
      "업데이트 사용 가능"
    ],
    [
      "正在校验安装包…",
      "Verifying installer…",
      "インストーラーを検証中…",
      "Installationspaket wird geprüft…",
      "Проверка установщика…",
      "Vérification de l’installeur…",
      "Verificando el instalador…",
      "Verifica del programma di installazione…",
      "Verificando o instalador…",
      "설치 프로그램 확인 중…"
    ],
    [
      "正在启动更新安装程序…",
      "Launching update installer…",
      "更新インストーラーを起動中…",
      "Update-Installation wird gestartet…",
      "Запуск установщика обновления…",
      "Lancement de l’installeur de mise à jour…",
      "Iniciando el instalador de la actualización…",
      "Avvio del programma di aggiornamento…",
      "Iniciando o instalador da atualização…",
      "업데이트 설치 프로그램 시작 중…"
    ],
    [
      "更新安装程序未能启动，请重试",
      "The update installer could not start. Try again.",
      "更新インストーラーを起動できませんでした。再試行してください。",
      "Die Update-Installation konnte nicht gestartet werden. Versuchen Sie es erneut.",
      "Не удалось запустить установщик обновления. Повторите попытку.",
      "L’installeur de mise à jour n’a pas pu démarrer. Réessayez.",
      "No se pudo iniciar el instalador de la actualización. Inténtalo de nuevo.",
      "Impossibile avviare il programma di aggiornamento. Riprova.",
      "Não foi possível iniciar o instalador da atualização. Tente novamente.",
      "업데이트 설치 프로그램을 시작할 수 없습니다. 다시 시도하세요."
    ],
    [
      "查看更新",
      "View update",
      "更新の詳細を見る",
      "Update ansehen",
      "Посмотреть обновление",
      "Voir la mise à jour",
      "Ver actualización",
      "Vedi aggiornamento",
      "Ver atualização",
      "업데이트 보기"
    ],
    [
      "重试下载",
      "Retry download",
      "ダウンロードを再試行",
      "Download erneut versuchen",
      "Повторить загрузку",
      "Réessayer le téléchargement",
      "Reintentar descarga",
      "Riprova il download",
      "Tentar baixar novamente",
      "다운로드 다시 시도"
    ],
    [
      "发布更新预览",
      "Release preview",
      "リリースのプレビュー",
      "Vorschau der Veröffentlichung",
      "Предпросмотр выпуска",
      "Aperçu de la version",
      "Vista previa de la versión",
      "Anteprima della versione",
      "Prévia da versão",
      "릴리스 미리보기"
    ],
    [
      "上传你的Skills",
      "Upload your Skills",
      "スキルをアップロード",
      "Eigene Skills hochladen",
      "Загрузите свои навыки",
      "Importer vos compétences",
      "Sube tus propias habilidades",
      "Carica le tue abilità",
      "Envie suas competências",
      "내 기술 업로드"
    ],
    [
      "导入 SKILL.md 或包含配套资源的文件夹。",
      "Import a SKILL.md file or a folder with its resources.",
      "SKILL.md ファイル、または関連リソースを含むフォルダーをインポートします。",
      "Importiere eine SKILL.md-Datei oder einen Ordner mit den zugehörigen Ressourcen.",
      "Импортируйте файл SKILL.md или папку с ресурсами навыка.",
      "Importez un fichier SKILL.md ou un dossier contenant ses ressources.",
      "Importa un archivo SKILL.md o una carpeta con sus recursos.",
      "Importa un file SKILL.md o una cartella con le relative risorse.",
      "Importe um arquivo SKILL.md ou uma pasta com os recursos correspondentes.",
      "SKILL.md 파일 또는 관련 리소스가 들어 있는 폴더를 가져오세요."
    ],
    [
      "上传",
      "Upload",
      "アップロード",
      "Hochladen",
      "Загрузить",
      "Importer",
      "Subir",
      "Carica",
      "Enviar",
      "업로드"
    ],
    [
      "新建 Skill",
      "New Skill",
      "新しいスキル",
      "Neuer Skill",
      "Новый навык",
      "Nouvelle compétence",
      "Nueva habilidad",
      "Nuova abilità",
      "Nova competência",
      "새 기술"
    ],
    [
      "Skills 市场",
      "Skills Marketplace",
      "スキルマーケット",
      "Skill-Marktplatz",
      "Магазин навыков",
      "Boutique de compétences",
      "Mercado de habilidades",
      "Marketplace delle abilità",
      "Marketplace de competências",
      "기술 마켓"
    ],
    [
      "浏览官方目录，在本机为 Skills 评分。",
      "Browse official Skills and rate them on this device.",
      "公式のスキルを閲覧し、この端末で評価できます。",
      "Durchsuche offizielle Skills und bewerte sie auf diesem Gerät.",
      "Просматривайте официальные навыки и оценивайте их на этом устройстве.",
      "Parcourez les compétences officielles et évaluez-les sur cet appareil.",
      "Explora las habilidades oficiales y puntúalas en este dispositivo.",
      "Esplora le abilità ufficiali e valutale su questo dispositivo.",
      "Explore as competências oficiais e avalie-as neste dispositivo.",
      "공식 기술을 둘러보고 이 기기에서 평가하세요."
    ],
    [
      "搜索市场 Skills",
      "Search the marketplace",
      "マーケットでスキルを検索",
      "Skills im Marktplatz suchen",
      "Поиск по магазину навыков",
      "Rechercher dans la boutique",
      "Buscar en el mercado",
      "Cerca nel marketplace",
      "Buscar no marketplace",
      "마켓에서 기술 검색"
    ],
    [
      "官方 Skills",
      "Official Skills",
      "公式スキル",
      "Offizielle Skills",
      "Официальные навыки",
      "Compétences officielles",
      "Habilidades oficiales",
      "Abilità ufficiali",
      "Competências oficiais",
      "공식 기술"
    ],
    [
      "搜索已安装的 Skills",
      "Search installed Skills",
      "インストール済みのスキルを検索",
      "Installierte Skills suchen",
      "Поиск установленных навыков",
      "Rechercher les compétences installées",
      "Buscar habilidades instaladas",
      "Cerca tra le abilità installate",
      "Buscar competências instaladas",
      "설치된 기술 검색"
    ],
    [
      "暂无副标题",
      "No description",
      "説明なし",
      "Keine Beschreibung",
      "Без описания",
      "Aucune description",
      "Sin descripción",
      "Nessuna descrizione",
      "Sem descrição",
      "설명 없음"
    ],
    [
      "本地创建",
      "Created locally",
      "ローカルで作成",
      "Lokal erstellt",
      "Создано на устройстве",
      "Créé localement",
      "Creado en este dispositivo",
      "Creato in locale",
      "Criado localmente",
      "기기에서 생성됨"
    ],
    [
      "本地副本",
      "Local copy",
      "ローカルコピー",
      "Lokale Kopie",
      "Локальная копия",
      "Copie locale",
      "Copia local",
      "Copia locale",
      "Cópia local",
      "로컬 사본"
    ],
    [
      "正在读取 Skills…",
      "Loading Skills…",
      "スキルを読み込み中…",
      "Skills werden geladen…",
      "Загрузка навыков…",
      "Chargement des compétences…",
      "Cargando habilidades…",
      "Caricamento delle abilità…",
      "Carregando competências…",
      "기술을 불러오는 중…"
    ],
    [
      "正在读取 SKILL.md…",
      "Loading SKILL.md…",
      "SKILL.md を読み込み中…",
      "SKILL.md wird geladen…",
      "Загрузка SKILL.md…",
      "Chargement de SKILL.md…",
      "Cargando SKILL.md…",
      "Caricamento di SKILL.md…",
      "Carregando SKILL.md…",
      "SKILL.md를 불러오는 중…"
    ],
    [
      "没有匹配的 Skills",
      "No matching Skills",
      "一致するスキルがありません",
      "Keine passenden Skills",
      "Подходящих навыков нет",
      "Aucune compétence ne correspond à la recherche",
      "No hay habilidades que coincidan",
      "Nessuna abilità corrispondente",
      "Nenhuma competência corresponde à busca",
      "검색과 일치하는 기술이 없습니다"
    ],
    [
      "还没有 Skills。可以上传、创建，或从市场安装。",
      "No Skills yet. Upload one, create one, or install one from the marketplace.",
      "スキルがまだありません。アップロードするか、新規作成するか、マーケットからインストールしてください。",
      "Noch keine Skills. Lade einen hoch, erstelle einen oder installiere einen aus dem Marktplatz.",
      "Навыков пока нет. Загрузите или создайте свой либо установите навык из магазина.",
      "Aucune compétence pour le moment. Importez-en une, créez-en une ou installez-en une depuis la boutique.",
      "Aún no hay habilidades. Sube una, créala o instálala desde el mercado.",
      "Non ci sono ancora abilità. Caricane una, creane una o installane una dal marketplace.",
      "Ainda não há competências. Envie uma, crie uma ou instale uma pelo marketplace.",
      "아직 기술이 없습니다. 기술을 업로드하거나 새로 만들거나 마켓에서 설치하세요."
    ],
    [
      "暂无可浏览的官方 Skills。",
      "No official Skills to browse yet.",
      "閲覧できる公式スキルはまだありません。",
      "Noch keine offiziellen Skills verfügbar.",
      "Официальных навыков пока нет.",
      "Aucune compétence officielle disponible pour le moment.",
      "Aún no hay habilidades oficiales disponibles.",
      "Non ci sono ancora abilità ufficiali disponibili.",
      "Ainda não há competências oficiais disponíveis.",
      "아직 볼 수 있는 공식 기술이 없습니다."
    ],
    [
      "选择 SKILL.md",
      "Choose a SKILL.md file",
      "SKILL.md ファイルを選択",
      "SKILL.md-Datei auswählen",
      "Выберите файл SKILL.md",
      "Choisir un fichier SKILL.md",
      "Elegir un archivo SKILL.md",
      "Scegli un file SKILL.md",
      "Escolher um arquivo SKILL.md",
      "SKILL.md 파일 선택"
    ],
    [
      "选择 Skills 文件夹",
      "Choose a Skill folder",
      "スキルのフォルダーを選択",
      "Skill-Ordner auswählen",
      "Выберите папку навыка",
      "Choisir le dossier d’une compétence",
      "Elegir una carpeta de habilidades",
      "Scegli la cartella di un’abilità",
      "Escolher uma pasta de competência",
      "기술 폴더 선택"
    ],
    [
      "评价",
      "Rate",
      "評価する",
      "Bewerten",
      "Оценить",
      "Évaluer",
      "Puntuar",
      "Valuta",
      "Avaliar",
      "평가하기"
    ],
    [
      "我的评价（仅本机）",
      "My rating (this device only)",
      "自分の評価（この端末のみ）",
      "Meine Bewertung (nur auf diesem Gerät)",
      "Моя оценка (только на этом устройстве)",
      "Mon évaluation (sur cet appareil uniquement)",
      "Mi puntuación (solo en este dispositivo)",
      "La mia valutazione (solo su questo dispositivo)",
      "Minha avaliação (somente neste dispositivo)",
      "내 평가(이 기기에만 저장)"
    ],
    [
      "{0} 星",
      "{0} stars",
      "星 {0} つ",
      "{0} Sterne",
      "Звёзд: {0}",
      "{0} étoiles",
      "{0} estrellas",
      "{0} stelle",
      "{0} estrelas",
      "별 {0}개"
    ],
    [
      "清除评价",
      "Clear rating",
      "評価を取り消す",
      "Bewertung löschen",
      "Удалить оценку",
      "Effacer l’évaluation",
      "Quitar puntuación",
      "Rimuovi la valutazione",
      "Remover avaliação",
      "평가 지우기"
    ],
    [
      "安装",
      "Install",
      "インストール",
      "Installieren",
      "Установить",
      "Installer",
      "Instalar",
      "Installa",
      "Instalar",
      "설치하기"
    ],
    [
      "编辑 Skills",
      "Edit Skill",
      "スキルを編集",
      "Skill bearbeiten",
      "Редактировать навык",
      "Modifier la compétence",
      "Editar habilidad",
      "Modifica abilità",
      "Editar competência",
      "기술 편집"
    ],
    [
      "删除 Skills",
      "Delete Skill",
      "スキルを削除",
      "Skill löschen",
      "Удалить навык",
      "Supprimer la compétence",
      "Eliminar habilidad",
      "Elimina abilità",
      "Excluir competência",
      "기술 삭제"
    ],
    [
      "编辑 Skills：{0}",
      "Edit Skill: {0}",
      "スキルを編集：{0}",
      "Skill bearbeiten: {0}",
      "Редактировать навык: {0}",
      "Modifier la compétence : {0}",
      "Editar habilidad: {0}",
      "Modifica abilità: {0}",
      "Editar competência: {0}",
      "기술 편집: {0}"
    ],
    [
      "删除 Skills：{0}",
      "Delete Skill: {0}",
      "スキルを削除：{0}",
      "Skill löschen: {0}",
      "Удалить навык: {0}",
      "Supprimer la compétence : {0}",
      "Eliminar habilidad: {0}",
      "Elimina abilità: {0}",
      "Excluir competência: {0}",
      "기술 삭제: {0}"
    ],
    [
      "评价 Skill：{0}",
      "Rate Skill: {0}",
      "スキルを評価：{0}",
      "Skill bewerten: {0}",
      "Оценить навык: {0}",
      "Évaluer la compétence : {0}",
      "Puntuar habilidad: {0}",
      "Valuta abilità: {0}",
      "Avaliar competência: {0}",
      "기술 평가: {0}"
    ],
    [
      "返回 Skills",
      "Back to Skills",
      "スキル一覧に戻る",
      "Zurück zu den Skills",
      "Назад к навыкам",
      "Retour aux compétences",
      "Volver a las habilidades",
      "Torna alle abilità",
      "Voltar às competências",
      "기술 목록으로 돌아가기"
    ],
    [
      "输入你想创建的Skills",
      "What Skill would you like to create?",
      "どのようなスキルを作成しますか？",
      "Welchen Skill möchtest du erstellen?",
      "Какой навык вы хотите создать?",
      "Quelle compétence souhaitez-vous créer ?",
      "¿Qué habilidad quieres crear?",
      "Quale abilità vuoi creare?",
      "Qual competência você quer criar?",
      "어떤 기술을 만들고 싶으세요?"
    ],
    [
      "Skills 创建要求",
      "Skill creation request",
      "スキル作成のリクエスト",
      "Anfrage zur Skill-Erstellung",
      "Запрос на создание навыка",
      "Demande de création de compétence",
      "Solicitud de creación de habilidad",
      "Richiesta di creazione dell’abilità",
      "Solicitação de criação de competência",
      "기술 만들기 요청"
    ],
    [
      "描述这个 Skill 适合什么任务，以及希望它怎么做…",
      "Describe when to use this Skill and what it should do…",
      "このスキルを使う場面と、実行してほしい内容を説明してください…",
      "Beschreibe, wann dieser Skill eingesetzt werden soll und was er tun soll…",
      "Опишите, когда использовать этот навык и что он должен делать…",
      "Indiquez quand utiliser cette compétence et ce qu’elle doit faire…",
      "Describe cuándo usar esta habilidad y qué debe hacer…",
      "Descrivi quando usare questa abilità e cosa deve fare…",
      "Descreva quando usar esta competência e o que ela deve fazer…",
      "이 기술을 언제 사용하고 어떤 동작을 해야 하는지 설명하세요…"
    ],
    [
      "主模型正在创建 Skill…",
      "The main model is drafting your Skill…",
      "メインモデルがスキルを作成中…",
      "Das Hauptmodell entwirft deinen Skill…",
      "Основная модель создаёт навык…",
      "Le modèle principal prépare votre compétence…",
      "El modelo principal está preparando tu habilidad…",
      "Il modello principale sta preparando la tua abilità…",
      "O modelo principal está preparando sua competência…",
      "기본 모델이 기술을 작성하는 중…"
    ],
    [
      "正在保存 Skill…",
      "Saving Skill…",
      "スキルを保存中…",
      "Skill wird gespeichert…",
      "Сохранение навыка…",
      "Enregistrement de la compétence…",
      "Guardando habilidad…",
      "Salvataggio dell’abilità…",
      "Salvando competência…",
      "기술을 저장하는 중…"
    ],
    [
      "已创建 Skill。",
      "Skill created.",
      "スキルを作成しました。",
      "Skill erstellt.",
      "Навык создан.",
      "Compétence créée.",
      "Habilidad creada.",
      "Abilità creata.",
      "Competência criada.",
      "기술을 만들었습니다."
    ],
    [
      "已保存 Skill。",
      "Skill saved.",
      "スキルを保存しました。",
      "Skill gespeichert.",
      "Навык сохранён.",
      "Compétence enregistrée.",
      "Habilidad guardada.",
      "Abilità salvata.",
      "Competência salva.",
      "기술을 저장했습니다."
    ],
    [
      "已上传 Skill。",
      "Skill uploaded.",
      "スキルをアップロードしました。",
      "Skill hochgeladen.",
      "Навык загружен.",
      "Compétence importée.",
      "Habilidad subida.",
      "Abilità caricata.",
      "Competência enviada.",
      "기술을 업로드했습니다."
    ],
    [
      "已删除 Skill。",
      "Skill deleted.",
      "スキルを削除しました。",
      "Skill gelöscht.",
      "Навык удалён.",
      "Compétence supprimée.",
      "Habilidad eliminada.",
      "Abilità eliminata.",
      "Competência excluída.",
      "기술을 삭제했습니다."
    ],
    [
      "已安装 Skill。",
      "Skill installed.",
      "スキルをインストールしました。",
      "Skill installiert.",
      "Навык установлен.",
      "Compétence installée.",
      "Habilidad instalada.",
      "Abilità installata.",
      "Competência instalada.",
      "기술을 설치했습니다."
    ],
    [
      "配套资源",
      "Supporting files",
      "関連ファイル",
      "Zugehörige Dateien",
      "Сопутствующие файлы",
      "Fichiers associés",
      "Archivos complementarios",
      "File di supporto",
      "Arquivos de apoio",
      "관련 파일"
    ],
    [
      "可修改 YAML 头部的 name、description，以及 Markdown 正文。",
      "Edit the name and description in the YAML header, or update the instructions below.",
      "YAML ヘッダーの name と description、および Markdown 本文を編集できます。",
      "Bearbeite name und description im YAML-Header sowie den Markdown-Text darunter.",
      "Можно изменить поля name и description в заголовке YAML и инструкции в Markdown.",
      "Modifiez les champs name et description dans l’en-tête YAML, ainsi que les instructions en Markdown.",
      "Edita los campos name y description del encabezado YAML y las instrucciones en Markdown.",
      "Modifica i campi name e description nell’intestazione YAML e le istruzioni in Markdown.",
      "Edite os campos name e description no cabeçalho YAML e as instruções em Markdown.",
      "YAML 헤더의 name과 description 및 Markdown 본문을 편집할 수 있습니다."
    ],
    [
      "删除 Skills？",
      "Delete this Skill?",
      "このスキルを削除しますか？",
      "Diesen Skill löschen?",
      "Удалить этот навык?",
      "Supprimer cette compétence ?",
      "¿Eliminar esta habilidad?",
      "Eliminare questa abilità?",
      "Excluir esta competência?",
      "이 기술을 삭제할까요?"
    ],
    [
      "此操作会移除 Skill 和本地修改。可从市场重新安装官方原版。",
      "This removes the Skill and your local edits. You can reinstall the original from the marketplace.",
      "スキルとローカルの変更が削除されます。公式版はマーケットから再インストールできます。",
      "Der Skill und deine lokalen Änderungen werden gelöscht. Die offizielle Version kannst du aus dem Marktplatz erneut installieren.",
      "Навык и локальные изменения будут удалены. Оригинальную версию можно снова установить из магазина.",
      "La compétence et vos modifications locales seront supprimées. Vous pourrez réinstaller la version officielle depuis la boutique.",
      "Se eliminarán la habilidad y tus cambios locales. Puedes reinstalar la versión oficial desde el mercado.",
      "L’abilità e le modifiche locali verranno rimosse. Puoi reinstallare la versione ufficiale dal marketplace.",
      "A competência e suas alterações locais serão removidas. Você pode reinstalar a versão oficial pelo marketplace.",
      "기술과 로컬 변경 사항이 삭제됩니다. 마켓에서 공식 버전을 다시 설치할 수 있습니다."
    ],
    [
      "此操作会从本机删除该 Skill，无法撤销。",
      "This permanently removes the Skill from this device.",
      "このスキルは端末から完全に削除されます。この操作は取り消せません。",
      "Dieser Skill wird dauerhaft von diesem Gerät gelöscht.",
      "Навык будет удалён с устройства без возможности восстановления.",
      "Cette compétence sera définitivement supprimée de cet appareil.",
      "La habilidad se eliminará de forma permanente de este dispositivo.",
      "L’abilità verrà rimossa definitivamente da questo dispositivo.",
      "A competência será excluída permanentemente deste dispositivo.",
      "기술이 이 기기에서 영구적으로 삭제됩니다."
    ],
    [
      "放弃未保存的修改？",
      "Discard unsaved changes?",
      "保存していない変更を破棄しますか？",
      "Nicht gespeicherte Änderungen verwerfen?",
      "Отменить несохранённые изменения?",
      "Abandonner les modifications non enregistrées ?",
      "¿Descartar los cambios sin guardar?",
      "Scartare le modifiche non salvate?",
      "Descartar alterações não salvas?",
      "저장하지 않은 변경 사항을 버릴까요?"
    ],
    [
      "离开后，本次对 SKILL.md 的修改不会保存。",
      "Your changes to SKILL.md will not be saved.",
      "この画面を離れると、SKILL.md の変更は保存されません。",
      "Änderungen an SKILL.md werden beim Verlassen nicht gespeichert.",
      "Если вы выйдете, изменения в SKILL.md не сохранятся.",
      "Vos modifications de SKILL.md ne seront pas enregistrées.",
      "Si sales, no se guardarán los cambios en SKILL.md.",
      "Se esci, le modifiche a SKILL.md non verranno salvate.",
      "Se você sair, suas alterações em SKILL.md não serão salvas.",
      "이 화면을 나가면 SKILL.md 변경 사항이 저장되지 않습니다."
    ],
    [
      "SKILL.md 的 YAML 头部格式无效。",
      "The YAML header in SKILL.md is invalid.",
      "SKILL.md の YAML ヘッダーの形式が無効です。",
      "Der YAML-Header in SKILL.md ist ungültig.",
      "Недопустимый формат заголовка YAML в SKILL.md.",
      "L’en-tête YAML de SKILL.md n’est pas valide.",
      "El encabezado YAML de SKILL.md no es válido.",
      "L’intestazione YAML di SKILL.md non è valida.",
      "O cabeçalho YAML em SKILL.md é inválido.",
      "SKILL.md의 YAML 헤더 형식이 올바르지 않습니다."
    ],
    [
      "请输入有效的 Skills 创建要求。",
      "Enter a valid Skill creation request.",
      "有効なスキル作成リクエストを入力してください。",
      "Gib eine gültige Anfrage zur Skill-Erstellung ein.",
      "Введите корректный запрос на создание навыка.",
      "Saisissez une demande de création de compétence valide.",
      "Introduce una solicitud válida para crear una habilidad.",
      "Inserisci una richiesta di creazione dell’abilità valida.",
      "Insira uma solicitação de criação de competência válida.",
      "올바른 기술 만들기 요청을 입력하세요."
    ],
    [
      "主模型返回的 Skill 格式无效，请重试。",
      "The main model returned an invalid Skill. Try again.",
      "メインモデルが無効な形式のスキルを返しました。再試行してください。",
      "Das Hauptmodell hat einen ungültigen Skill zurückgegeben. Versuche es erneut.",
      "Основная модель вернула навык в недопустимом формате. Повторите попытку.",
      "Le modèle principal a renvoyé une compétence dans un format non valide. Réessayez.",
      "El modelo principal devolvió una habilidad con un formato no válido. Inténtalo de nuevo.",
      "Il modello principale ha restituito un’abilità in un formato non valido. Riprova.",
      "O modelo principal retornou uma competência em um formato inválido. Tente novamente.",
      "기본 모델이 올바르지 않은 형식의 기술을 반환했습니다. 다시 시도하세요."
    ],
    [
      "Skills 创建超时，请重试。",
      "Skill creation timed out. Try again.",
      "スキルの作成がタイムアウトしました。再試行してください。",
      "Die Zeit für die Skill-Erstellung ist abgelaufen. Versuche es erneut.",
      "Время ожидания создания навыка истекло. Повторите попытку.",
      "La création de la compétence a dépassé le délai imparti. Réessayez.",
      "Se agotó el tiempo para crear la habilidad. Inténtalo de nuevo.",
      "Il tempo per creare l’abilità è scaduto. Riprova.",
      "O tempo para criar a competência se esgotou. Tente novamente.",
      "기술 만들기 시간이 초과되었습니다. 다시 시도하세요."
    ],
    [
      "已停止创建 Skills。",
      "Skill creation stopped.",
      "スキルの作成を中止しました。",
      "Skill-Erstellung wurde abgebrochen.",
      "Создание навыка остановлено.",
      "La création de la compétence a été interrompue.",
      "Se ha detenido la creación de la habilidad.",
      "La creazione dell’abilità è stata interrotta.",
      "A criação da competência foi interrompida.",
      "기술 만들기를 중단했습니다."
    ],
    [
      "无法通过主模型创建 Skills，请检查模型配置后重试。",
      "Could not create the Skill. Check the main model settings and try again.",
      "メインモデルでスキルを作成できませんでした。モデルの設定を確認して再試行してください。",
      "Der Skill konnte nicht erstellt werden. Prüfe die Einstellungen des Hauptmodells und versuche es erneut.",
      "Не удалось создать навык. Проверьте настройки основной модели и повторите попытку.",
      "Impossible de créer la compétence. Vérifiez les réglages du modèle principal et réessayez.",
      "No se pudo crear la habilidad. Revisa la configuración del modelo principal e inténtalo de nuevo.",
      "Impossibile creare l’abilità. Controlla le impostazioni del modello principale e riprova.",
      "Não foi possível criar a competência. Verifique as configurações do modelo principal e tente novamente.",
      "기술을 만들 수 없습니다. 기본 모델 설정을 확인한 뒤 다시 시도하세요."
    ],
    [
      "用户导入",
      "Imported by user",
      "ユーザーがインポート",
      "Vom Nutzer importiert",
      "Импортировано пользователем",
      "Importé par l’utilisateur",
      "Importado por el usuario",
      "Importato dall’utente",
      "Importado pelo usuário",
      "사용자가 가져옴"
    ],
    [
      "已有 Skills 创建请求正在处理。",
      "A Skill creation request is already in progress.",
      "スキルの作成リクエストを処理中です。",
      "Es wird bereits ein Skill erstellt.",
      "Запрос на создание навыка уже обрабатывается.",
      "Une demande de création de compétence est déjà en cours.",
      "Ya hay una solicitud de creación de habilidad en curso.",
      "È già in corso una richiesta di creazione di un’abilità.",
      "Já há uma solicitação de criação de competência em andamento.",
      "이미 기술 만들기 요청을 처리하는 중입니다."
    ],
    [
      "Skills 标识无效",
      "Invalid Skill ID",
      "スキル ID が無効です",
      "Ungültige Skill-ID",
      "Недействительный идентификатор навыка",
      "Identifiant de compétence non valide",
      "ID de habilidad no válido",
      "ID dell’abilità non valido",
      "ID de competência inválido",
      "기술 ID가 올바르지 않습니다"
    ],
    [
      "未知的 Skills 上传类型",
      "Unknown Skill upload type",
      "不明なスキルのアップロード形式です",
      "Unbekannter Uploadtyp für den Skill",
      "Неизвестный тип загрузки навыка",
      "Type d’importation de compétence inconnu",
      "Tipo de carga de habilidad desconocido",
      "Tipo di caricamento dell’abilità sconosciuto",
      "Tipo de envio de competência desconhecido",
      "알 수 없는 기술 업로드 유형입니다"
    ],
    [
      "需要有效的 SKILL.md 文件。",
      "A valid SKILL.md file is required.",
      "有効な SKILL.md ファイルが必要です。",
      "Eine gültige SKILL.md-Datei ist erforderlich.",
      "Нужен действительный файл SKILL.md.",
      "Un fichier SKILL.md valide est nécessaire.",
      "Se requiere un archivo SKILL.md válido.",
      "È necessario un file SKILL.md valido.",
      "É necessário um arquivo SKILL.md válido.",
      "올바른 SKILL.md 파일이 필요합니다."
    ],
    [
      "SKILL.md 必须是非空文本，最大 512 KB。",
      "SKILL.md must contain non-empty text and be at most 512 KB.",
      "SKILL.md にはテキストが必要です。上限は 512 KB です。",
      "SKILL.md muss Text enthalten und darf höchstens 512 KB groß sein.",
      "Файл SKILL.md должен содержать текст и иметь размер не более 512 KB.",
      "SKILL.md doit contenir du texte et ne pas dépasser 512 KB.",
      "SKILL.md debe contener texto y no superar los 512 KB.",
      "SKILL.md deve contenere testo e non superare 512 KB.",
      "O arquivo SKILL.md deve conter texto e ter no máximo 512 KB.",
      "SKILL.md는 내용이 있는 텍스트 파일이어야 하며 크기는 최대 512 KB입니다."
    ],
    [
      "请选择 SKILL.md 或 Markdown 文件。",
      "Choose a SKILL.md or Markdown file.",
      "SKILL.md または Markdown ファイルを選択してください。",
      "Wähle eine SKILL.md- oder Markdown-Datei aus.",
      "Выберите файл SKILL.md или другой файл Markdown.",
      "Choisissez un fichier SKILL.md ou un autre fichier Markdown.",
      "Elige un archivo SKILL.md u otro archivo Markdown.",
      "Scegli un file SKILL.md o un altro file Markdown.",
      "Escolha um arquivo SKILL.md ou outro arquivo Markdown.",
      "SKILL.md 또는 Markdown 파일을 선택하세요."
    ],
    [
      "只能编辑或删除 Skills",
      "You can only edit or delete Skills",
      "編集や削除ができるのはスキルのみです",
      "Nur Skills können bearbeitet oder gelöscht werden",
      "Редактировать или удалять можно только навыки",
      "Seules les compétences peuvent être modifiées ou supprimées",
      "Solo se pueden editar o eliminar habilidades",
      "Puoi modificare o eliminare solo abilità",
      "Você só pode editar ou excluir competências",
      "기술만 편집하거나 삭제할 수 있습니다"
    ],
    [
      "Skills 市场没有此内置项目",
      "This built-in Skill is not in the marketplace",
      "この組み込みスキルはマーケットにありません",
      "Dieser integrierte Skill ist nicht im Marktplatz verfügbar",
      "Этого встроенного навыка нет в магазине",
      "Cette compétence intégrée est absente de la boutique",
      "Esta habilidad integrada no está en el mercado",
      "Questa abilità integrata non è nel marketplace",
      "Esta competência integrada não está no marketplace",
      "마켓에 이 기본 제공 기술이 없습니다"
    ],
    [
      "Skills 评分无效",
      "Invalid Skill rating",
      "スキルの評価値が無効です",
      "Ungültige Skill-Bewertung",
      "Недопустимая оценка навыка",
      "Évaluation de compétence non valide",
      "Puntuación de habilidad no válida",
      "Valutazione dell’abilità non valida",
      "Avaliação de competência inválida",
      "기술 평가가 올바르지 않습니다"
    ],
    [
      "可选择安装（官方）",
      "Available to install (official)",
      "インストール可能（公式）",
      "Zur Installation verfügbar (offiziell)",
      "Доступно для установки (официальные)",
      "Disponibles à l’installation (officiels)",
      "Disponibles para instalar (oficiales)",
      "Disponibili per l’installazione (ufficiali)",
      "Disponíveis para instalar (oficiais)",
      "설치 가능(공식)"
    ],
    [
      "市场插件",
      "Marketplace plugins",
      "マーケットのプラグイン",
      "Marktplatz-Plugins",
      "Плагины из магазина",
      "Plugins de la boutique",
      "Plugins del mercado",
      "Plugin del marketplace",
      "Plugins do marketplace",
      "마켓 플러그인"
    ],
    [
      "还没有安装插件。",
      "No plugins installed yet.",
      "インストール済みのプラグインはありません。",
      "Noch keine Plugins installiert.",
      "Плагины ещё не установлены.",
      "Aucun plugin installé pour le moment.",
      "Aún no hay plugins instalados.",
      "Nessun plugin installato.",
      "Nenhum plugin instalado ainda.",
      "아직 설치된 플러그인이 없습니다."
    ],
    [
      "暂无可选的官方插件。",
      "No official plugins are available.",
      "利用可能な公式プラグインはありません。",
      "Keine offiziellen Plugins verfügbar.",
      "Официальных плагинов пока нет.",
      "Aucun plugin officiel disponible.",
      "No hay plugins oficiales disponibles.",
      "Nessun plugin ufficiale disponibile.",
      "Nenhum plugin oficial disponível.",
      "사용할 수 있는 공식 플러그인이 없습니다."
    ],
    [
      "尚未接入在线插件市场。",
      "The online marketplace is not connected yet.",
      "オンラインマーケットにはまだ接続されていません。",
      "Der Online-Marktplatz ist noch nicht angebunden.",
      "Онлайн-магазин пока не подключён.",
      "La boutique en ligne n’est pas encore connectée.",
      "El mercado en línea aún no está conectado.",
      "Il marketplace online non è ancora collegato.",
      "O marketplace on-line ainda não está conectado.",
      "온라인 플러그인 마켓이 아직 연결되지 않았습니다."
    ],
    [
      "搜索插件",
      "Search plugins",
      "プラグインを検索",
      "Plugins suchen",
      "Поиск плагинов",
      "Rechercher des plugins",
      "Buscar plugins",
      "Cerca plugin",
      "Buscar plugins",
      "플러그인 검색"
    ],
    [
      "清空搜索",
      "Clear search",
      "検索をクリア",
      "Suche leeren",
      "Очистить поиск",
      "Effacer la recherche",
      "Borrar búsqueda",
      "Cancella ricerca",
      "Limpar busca",
      "검색 지우기"
    ],
    [
      "管理插件",
      "Manage plugins",
      "プラグインを管理",
      "Plugins verwalten",
      "Управление плагинами",
      "Gérer les plugins",
      "Gestionar plugins",
      "Gestisci plugin",
      "Gerenciar plugins",
      "플러그인 관리"
    ],
    [
      "正在读取插件…",
      "Loading plugins…",
      "プラグインを読み込み中…",
      "Plugins werden geladen…",
      "Загрузка плагинов…",
      "Chargement des plugins…",
      "Cargando plugins…",
      "Caricamento dei plugin…",
      "Carregando plugins…",
      "플러그인을 불러오는 중…"
    ],
    [
      "暂时无法读取插件。",
      "Plugins could not be loaded.",
      "プラグインを読み込めませんでした。",
      "Plugins konnten nicht geladen werden.",
      "Не удалось загрузить плагины.",
      "Impossible de charger les plugins.",
      "No se pudieron cargar los plugins.",
      "Impossibile caricare i plugin.",
      "Não foi possível carregar os plugins.",
      "플러그인을 불러올 수 없습니다."
    ],
    [
      "没有匹配的插件。",
      "No plugins match your search.",
      "検索条件に一致するプラグインはありません。",
      "Keine passenden Plugins gefunden.",
      "Плагины по запросу не найдены.",
      "Aucun plugin ne correspond à la recherche.",
      "Ningún plugin coincide con tu búsqueda.",
      "Nessun plugin corrisponde alla ricerca.",
      "Nenhum plugin corresponde à busca.",
      "검색과 일치하는 플러그인이 없습니다."
    ],
    [
      "管理插件：{0}",
      "Manage plugin: {0}",
      "プラグインを管理：{0}",
      "Plugin verwalten: {0}",
      "Управление плагином: {0}",
      "Gérer le plugin : {0}",
      "Gestionar plugin: {0}",
      "Gestisci plugin: {0}",
      "Gerenciar plugin: {0}",
      "플러그인 관리: {0}"
    ],
    [
      "停用插件",
      "Disable plugin",
      "プラグインを無効にする",
      "Plugin deaktivieren",
      "Отключить плагин",
      "Désactiver le plugin",
      "Desactivar plugin",
      "Disattiva plugin",
      "Desativar plugin",
      "플러그인 사용 중지"
    ],
    [
      "启用插件",
      "Enable plugin",
      "プラグインを有効にする",
      "Plugin aktivieren",
      "Включить плагин",
      "Activer le plugin",
      "Activar plugin",
      "Attiva plugin",
      "Ativar plugin",
      "플러그인 사용"
    ],
    [
      "编辑插件",
      "Edit plugin",
      "プラグインを編集",
      "Plugin bearbeiten",
      "Редактировать плагин",
      "Modifier le plugin",
      "Editar plugin",
      "Modifica plugin",
      "Editar plugin",
      "플러그인 편집"
    ],
    [
      "卸载",
      "Uninstall",
      "アンインストール",
      "Deinstallieren",
      "Удалить",
      "Désinstaller",
      "Desinstalar",
      "Disinstalla",
      "Desinstalar",
      "제거"
    ],
    [
      "卸载插件？",
      "Uninstall plugin?",
      "プラグインをアンインストールしますか？",
      "Plugin deinstallieren?",
      "Удалить плагин?",
      "Désinstaller le plugin ?",
      "¿Desinstalar el plugin?",
      "Disinstallare il plugin?",
      "Desinstalar o plugin?",
      "플러그인을 제거할까요?"
    ],
    [
      "“{0}”的本地副本及修改会被移除。",
      "The local copy of “{0}” and any edits will be removed.",
      "「{0}」のローカルコピーと変更が削除されます。",
      "Die lokale Kopie von „{0}“ und alle Änderungen werden entfernt.",
      "Локальная копия «{0}» и все изменения будут удалены.",
      "La copie locale de « {0} » et ses modifications seront supprimées.",
      "Se eliminarán la copia local de «{0}» y todos sus cambios.",
      "La copia locale di «{0}» e le relative modifiche verranno rimosse.",
      "A cópia local de “{0}” e todas as alterações serão removidas.",
      "“{0}”의 로컬 사본과 변경 사항이 삭제됩니다."
    ],
    [
      "未提供创建者",
      "Creator not listed",
      "作成者の記載なし",
      "Kein Ersteller angegeben",
      "Автор не указан",
      "Créateur non indiqué",
      "Creador no indicado",
      "Autore non indicato",
      "Criador não informado",
      "제작자 정보 없음"
    ],
    [
      "未提供创建日期",
      "Creation date not listed",
      "作成日の記載なし",
      "Kein Erstellungsdatum angegeben",
      "Дата создания не указана",
      "Date de création non indiquée",
      "Fecha de creación no indicada",
      "Data di creazione non indicata",
      "Data de criação não informada",
      "제작 날짜 정보 없음"
    ],
    [
      "描述",
      "Description",
      "説明",
      "Beschreibung",
      "Описание",
      "Description",
      "Descripción",
      "Descrizione",
      "Descrição",
      "설명"
    ],
    [
      "更新日志",
      "Changelog",
      "変更履歴",
      "Änderungsprotokoll",
      "Список изменений",
      "Journal des modifications",
      "Registro de cambios",
      "Cronologia delle modifiche",
      "Histórico de alterações",
      "변경 기록"
    ],
    [
      "暂无更新日志。",
      "No changelog yet.",
      "変更履歴はまだありません。",
      "Noch kein Änderungsprotokoll vorhanden.",
      "Списка изменений пока нет.",
      "Aucun journal des modifications pour le moment.",
      "Aún no hay un registro de cambios.",
      "Nessuna cronologia delle modifiche.",
      "Ainda não há histórico de alterações.",
      "아직 변경 기록이 없습니다."
    ],
    [
      "安全验证",
      "Security verification",
      "安全性の確認",
      "Sicherheitsprüfung",
      "Проверка безопасности",
      "Vérification de sécurité",
      "Verificación de seguridad",
      "Verifica di sicurezza",
      "Verificação de segurança",
      "보안 검증"
    ],
    [
      "未验证",
      "Unverified",
      "未確認",
      "Nicht geprüft",
      "Не проверен",
      "Non vérifié",
      "Sin verificar",
      "Non verificato",
      "Não verificado",
      "검증되지 않음"
    ],
    [
      "已验证安全",
      "Verified safe",
      "安全性確認済み",
      "Sicherheit bestätigt",
      "Безопасность подтверждена",
      "Sécurité vérifiée",
      "Seguridad verificada",
      "Sicurezza verificata",
      "Segurança verificada",
      "안전성 검증 완료"
    ],
    [
      "下载",
      "Download",
      "ダウンロード",
      "Herunterladen",
      "Скачать",
      "Télécharger",
      "Descargar",
      "Scarica",
      "Baixar",
      "다운로드"
    ],
    [
      "新插件的名字",
      "New plugin name",
      "新しいプラグインの名前",
      "Name des neuen Plugins",
      "Название нового плагина",
      "Nom du nouveau plugin",
      "Nombre del nuevo plugin",
      "Nome del nuovo plugin",
      "Nome do novo plugin",
      "새 플러그인 이름"
    ],
    [
      "例如：暖色侧栏",
      "Example: Warm sidebar",
      "例：暖色のサイドバー",
      "Beispiel: Seitenleiste in warmen Farben",
      "Например: тёплый цвет боковой панели",
      "Exemple : barre latérale aux tons chauds",
      "Ejemplo: barra lateral cálida",
      "Esempio: barra laterale dai toni caldi",
      "Exemplo: barra lateral em tons quentes",
      "예: 따뜻한 색의 사이드바"
    ],
    [
      "插件截图",
      "Plugin screenshots",
      "プラグインのスクリーンショット",
      "Plugin-Screenshots",
      "Скриншоты плагина",
      "Captures du plugin",
      "Capturas del plugin",
      "Screenshot del plugin",
      "Capturas do plugin",
      "플러그인 스크린샷"
    ],
    [
      "上一张截图",
      "Previous screenshot",
      "前のスクリーンショット",
      "Vorheriger Screenshot",
      "Предыдущий скриншот",
      "Capture précédente",
      "Captura anterior",
      "Screenshot precedente",
      "Captura anterior",
      "이전 스크린샷"
    ],
    [
      "下一张截图",
      "Next screenshot",
      "次のスクリーンショット",
      "Nächster Screenshot",
      "Следующий скриншот",
      "Capture suivante",
      "Captura siguiente",
      "Screenshot successivo",
      "Próxima captura",
      "다음 스크린샷"
    ],
    [
      "浏览官方与市场插件，管理自己安装的界面插件。",
      "Browse official and marketplace plugins, and manage the UI plugins you install.",
      "公式とマーケットのプラグインを閲覧し、インストールした UI プラグインを管理します。",
      "Offizielle Plugins und Marktplatz-Plugins durchsuchen und installierte UI-Plugins verwalten.",
      "Просматривайте официальные плагины и плагины магазина и управляйте установленными плагинами интерфейса.",
      "Parcourez les plugins officiels et ceux de la boutique, et gérez vos plugins d’interface installés.",
      "Explora los plugins oficiales y del mercado, y gestiona los plugins de interfaz que instales.",
      "Sfoglia i plugin ufficiali e del marketplace e gestisci i plugin di interfaccia che installi.",
      "Explore os plugins oficiais e do marketplace e gerencie os plugins de interface instalados.",
      "공식 및 마켓 플러그인을 살펴보고 설치한 UI 플러그인을 관리하세요."
    ],
    [
      "插件不在可安装目录中",
      "This plugin is not available to install",
      "このプラグインはインストールできません",
      "Dieses Plugin ist nicht zur Installation verfügbar",
      "Этот плагин недоступен для установки",
      "Ce plugin ne peut pas être installé",
      "Este plugin no está disponible para instalar",
      "Questo plugin non è disponibile per l’installazione",
      "Este plugin não está disponível para instalação",
      "이 플러그인은 설치할 수 없습니다"
    ],
    [
      "此插件标识由官方目录保留",
      "This plugin ID is reserved by the official catalog",
      "このプラグイン ID は公式カタログ用です",
      "Diese Plugin-ID ist für den offiziellen Katalog reserviert",
      "Этот идентификатор зарезервирован официальным каталогом",
      "Cet identifiant est réservé par le catalogue officiel",
      "Este ID está reservado por el catálogo oficial",
      "Questo ID è riservato al catalogo ufficiale",
      "Este ID está reservado para o catálogo oficial",
      "이 플러그인 ID는 공식 카탈로그용으로 예약되어 있습니다"
    ],
    [
      "处理中",
      "Processing",
      "処理中",
      "Wird verarbeitet",
      "Обработка",
      "Traitement en cours",
      "Procesando",
      "Elaborazione",
      "Processando",
      "처리 중"
    ],
    [
      "正在运行",
      "Running",
      "実行中",
      "Wird ausgeführt",
      "Выполняется",
      "Exécution en cours",
      "Ejecutando",
      "In esecuzione",
      "Executando",
      "실행 중"
    ],
    [
      "已运行",
      "Ran",
      "実行済み",
      "Ausgeführt",
      "Команда выполнена",
      "Exécuté",
      "Ejecutado",
      "Eseguito",
      "Executado",
      "실행 완료"
    ],
    [
      "运行失败",
      "Command failed",
      "コマンドの実行に失敗",
      "Befehl fehlgeschlagen",
      "Ошибка выполнения",
      "Échec de la commande",
      "Error al ejecutar",
      "Comando non riuscito",
      "Falha na execução",
      "명령 실행 실패"
    ],
    [
      "正在读取",
      "Reading",
      "読み取り中",
      "Wird gelesen",
      "Чтение",
      "Lecture en cours",
      "Leyendo",
      "Lettura in corso",
      "Lendo",
      "읽는 중"
    ],
    [
      "已读取",
      "Read",
      "読み取り済み",
      "Gelesen",
      "Прочитано",
      "Lu",
      "Leído",
      "Letto",
      "Lido",
      "읽기 완료"
    ],
    [
      "读取失败",
      "Read failed",
      "読み取りに失敗",
      "Lesen fehlgeschlagen",
      "Ошибка чтения",
      "Échec de la lecture",
      "Error de lectura",
      "Lettura non riuscita",
      "Falha na leitura",
      "읽기 실패"
    ],
    [
      "正在搜索文件",
      "Searching files",
      "ファイル検索中",
      "Dateisuche läuft",
      "Поиск файлов",
      "Recherche de fichiers",
      "Buscando archivos",
      "Ricerca dei file",
      "Buscando arquivos",
      "파일 검색 중"
    ],
    [
      "已搜索文件",
      "Searched files",
      "ファイル検索済み",
      "Dateien durchsucht",
      "Поиск файлов завершён",
      "Fichiers recherchés",
      "Búsqueda completada",
      "Ricerca dei file completata",
      "Busca de arquivos concluída",
      "파일 검색 완료"
    ],
    [
      "搜索失败",
      "Search failed",
      "検索に失敗",
      "Suche fehlgeschlagen",
      "Ошибка поиска",
      "Échec de la recherche",
      "Error de búsqueda",
      "Ricerca non riuscita",
      "Falha na busca",
      "검색 실패"
    ],
    [
      "正在读取目录",
      "Listing folder",
      "フォルダーを読み取り中",
      "Ordner wird gelesen",
      "Чтение папки",
      "Lecture du dossier",
      "Listando carpeta",
      "Lettura della cartella",
      "Listando pasta",
      "폴더 읽는 중"
    ],
    [
      "已读取目录",
      "Listed folder",
      "フォルダーの読み取り済み",
      "Ordner gelesen",
      "Папка прочитана",
      "Dossier lu",
      "Carpeta listada",
      "Cartella letta",
      "Pasta listada",
      "폴더 읽기 완료"
    ],
    [
      "正在写入",
      "Writing",
      "書き込み中",
      "Wird geschrieben",
      "Запись",
      "Écriture en cours",
      "Escribiendo",
      "Scrittura in corso",
      "Gravando",
      "쓰는 중"
    ],
    [
      "已写入",
      "Wrote",
      "書き込み済み",
      "Geschrieben",
      "Записано",
      "Écrit",
      "Escrito",
      "Scritto",
      "Gravado",
      "쓰기 완료"
    ],
    [
      "写入失败",
      "Write failed",
      "書き込みに失敗",
      "Schreiben fehlgeschlagen",
      "Ошибка записи",
      "Échec de l’écriture",
      "Error de escritura",
      "Scrittura non riuscita",
      "Falha na gravação",
      "쓰기 실패"
    ],
    [
      "正在编辑",
      "Editing",
      "編集中",
      "Wird bearbeitet",
      "Редактирование",
      "Modification en cours",
      "Editando",
      "Modifica in corso",
      "Editando",
      "편집 중"
    ],
    [
      "已编辑",
      "Edited",
      "編集済み",
      "Bearbeitet",
      "Отредактировано",
      "Modifié",
      "Editado",
      "Modificato",
      "Editado",
      "편집 완료"
    ],
    [
      "编辑失败",
      "Edit failed",
      "編集に失敗",
      "Bearbeitung fehlgeschlagen",
      "Ошибка редактирования",
      "Échec de la modification",
      "Error de edición",
      "Modifica non riuscita",
      "Falha na edição",
      "편집 실패"
    ],
    [
      "正在创建目录",
      "Creating folder",
      "フォルダーを作成中",
      "Ordner wird erstellt",
      "Создание папки",
      "Création du dossier",
      "Creando carpeta",
      "Creazione della cartella",
      "Criando pasta",
      "폴더 만드는 중"
    ],
    [
      "已创建目录",
      "Created folder",
      "フォルダーを作成済み",
      "Ordner erstellt",
      "Папка создана",
      "Dossier créé",
      "Carpeta creada",
      "Cartella creata",
      "Pasta criada",
      "폴더 생성 완료"
    ],
    [
      "创建失败",
      "Creation failed",
      "作成に失敗",
      "Erstellung fehlgeschlagen",
      "Ошибка создания",
      "Échec de la création",
      "Error de creación",
      "Creazione non riuscita",
      "Falha na criação",
      "생성 실패"
    ],
    [
      "正在删除",
      "Deleting",
      "削除中",
      "Wird gelöscht",
      "Удаление",
      "Suppression en cours",
      "Eliminando",
      "Eliminazione in corso",
      "Excluindo",
      "삭제 중"
    ],
    [
      "删除失败",
      "Delete failed",
      "削除に失敗",
      "Löschen fehlgeschlagen",
      "Ошибка удаления",
      "Échec de la suppression",
      "Error al eliminar",
      "Eliminazione non riuscita",
      "Falha na exclusão",
      "삭제 실패"
    ],
    [
      "显示最近 {0} 条记录",
      "Showing the last {0} steps",
      "直近 {0} ステップを表示",
      "Letzte {0} Schritte",
      "Последние шаги: {0}",
      "{0} dernières étapes affichées",
      "Últimos {0} pasos",
      "Ultimi {0} passaggi",
      "Últimas {0} etapas",
      "최근 단계 {0}개 표시"
    ],
    [
      "1 个步骤",
      "1 step",
      "1 ステップ",
      "1 Schritt",
      "1 шаг",
      "1 étape",
      "1 paso",
      "1 passaggio",
      "1 etapa",
      "1단계"
    ],
    [
      "退出码：{0}",
      "Exit code: {0}",
      "終了コード：{0}",
      "Exitcode: {0}",
      "Код выхода: {0}",
      "Code de sortie : {0}",
      "Código de salida: {0}",
      "Codice di uscita: {0}",
      "Código de saída: {0}",
      "종료 코드: {0}"
    ],
    [
      "长时与永久记忆",
      "Long-term and permanent memory",
      "長期・永続メモリ",
      "Langzeitgedächtnis und dauerhafte Erinnerungen",
      "Долговременная и постоянная память",
      "Mémoire à long terme et permanente",
      "Memoria a largo plazo y permanente",
      "Memoria a lungo termine e permanente",
      "Memória de longo prazo e permanente",
      "장기 및 영구 메모리"
    ],
    [
      "短时记忆",
      "Short-term memory",
      "短期メモリ",
      "Kurzzeitgedächtnis",
      "Кратковременная память",
      "Mémoire à court terme",
      "Memoria a corto plazo",
      "Memoria a breve termine",
      "Memória de curto prazo",
      "단기 메모리"
    ],
    [
      "会话记忆",
      "Session memory",
      "会話メモリ",
      "Sitzungsgedächtnis",
      "Память сеанса",
      "Mémoire de la conversation",
      "Memoria de la conversación",
      "Memoria della conversazione",
      "Memória da conversa",
      "대화 메모리"
    ],
    [
      "打开模型设置",
      "Open model settings",
      "モデル設定を開く",
      "Modelleinstellungen öffnen",
      "Открыть настройки моделей",
      "Ouvrir les paramètres des modèles",
      "Abrir la configuración de modelos",
      "Apri le impostazioni dei modelli",
      "Abrir as configurações de modelos",
      "모델 설정 열기"
    ],
    [
      "原记忆模型不可用，自动摘要已暂停。可在模型设置重新启用原模型，或选择下方可用模型。",
      "Automatic summaries are paused because the original memory model is unavailable. Re-enable it in Model settings or choose an available model below.",
      "元のメモリ用モデルが使えないため、自動要約を一時停止しました。モデル設定で元のモデルを再度有効にするか、下から利用可能なモデルを選んでください。",
      "Automatische Zusammenfassungen pausieren, weil das bisherige Gedächtnismodell nicht verfügbar ist. Aktiviere es in den Modelleinstellungen erneut oder wähle unten ein verfügbares Modell.",
      "Автоматические сводки приостановлены: исходная модель памяти недоступна. Включите её в настройках моделей или выберите доступную модель ниже.",
      "Les résumés automatiques sont en pause, car le modèle de mémoire d’origine est indisponible. Réactivez-le dans les paramètres des modèles ou choisissez un modèle disponible ci-dessous.",
      "Los resúmenes automáticos están en pausa porque el modelo de memoria original no está disponible. Reactívalo en la configuración de modelos o elige uno disponible abajo.",
      "I riepiloghi automatici sono sospesi perché il modello di memoria originale non è disponibile. Riattivalo nelle impostazioni o scegli un modello disponibile qui sotto.",
      "Os resumos automáticos estão pausados porque o modelo de memória original está indisponível. Reative-o nas configurações de modelos ou escolha um modelo disponível abaixo.",
      "기존 메모리 모델을 사용할 수 없어 자동 요약이 일시 중지되었습니다. 모델 설정에서 기존 모델을 다시 활성화하거나 아래에서 사용 가능한 모델을 선택하세요."
    ],
    [
      "使用主模型：{0}",
      "Use main model: {0}",
      "メインモデルを使う：{0}",
      "Hauptmodell verwenden: {0}",
      "Использовать основную модель: {0}",
      "Utiliser le modèle principal : {0}",
      "Usar el modelo principal: {0}",
      "Usa il modello principale: {0}",
      "Usar o modelo principal: {0}",
      "기본 모델 사용: {0}"
    ],
    [
      "使用附属模型：{0}",
      "Use auxiliary model: {0}",
      "補助モデルを使う：{0}",
      "Zusatzmodell verwenden: {0}",
      "Использовать вспомогательную модель: {0}",
      "Utiliser le modèle auxiliaire : {0}",
      "Usar el modelo auxiliar: {0}",
      "Usa il modello ausiliario: {0}",
      "Usar o modelo auxiliar: {0}",
      "보조 모델 사용: {0}"
    ],
    [
      "保存角色后，Aelunae 会自动整理会话记忆。",
      "Save a character to let Aelunae organize conversation memory automatically.",
      "キャラクターを保存すると、Aelunae が会話の記憶を自動で整理します。",
      "Speichere einen Charakter, damit Aelunae das Gesprächsgedächtnis automatisch organisiert.",
      "Сохраните персонажа, чтобы Aelunae автоматически упорядочивал память разговоров.",
      "Enregistrez un personnage pour qu’Aelunae organise automatiquement la mémoire des conversations.",
      "Guarda un personaje para que Aelunae organice automáticamente la memoria de las conversaciones.",
      "Salva un personaggio per far sì che Aelunae organizzi automaticamente la memoria delle conversazioni.",
      "Salve um personagem para que o Aelunae organize automaticamente a memória das conversas.",
      "캐릭터를 저장하면 Aelunae가 대화 메모리를 자동으로 정리합니다."
    ],
    [
      "保存角色设定后自动启用：从普通和归档会话增量生成压缩的长短期摘要；重要且明确的用户事实存入永久记忆，不保存密码、密钥等凭据，也不会自动覆盖角色提示词。可按范围手动编辑、压缩或清除，对话记录不受影响。",
      "Saving a character enables compact long-term and short-term summaries that update from active and archived conversations. Explicit, important facts go into permanent memory. Passwords and keys are excluded, and the character prompt stays intact. You can edit, compress, or clear each memory scope without changing the conversation history.",
      "キャラクターを保存すると、進行中とアーカイブ済みの会話から簡潔な長期・短期の要約が順次更新されます。明示された重要な事実は永続メモリに保存されます。パスワードやキーは保存せず、キャラクタープロンプトも変えません。会話履歴に影響を与えずに、範囲ごとに編集、圧縮、消去できます。",
      "Beim Speichern eines Charakters werden kompakte Lang- und Kurzzeitzusammenfassungen aus aktiven und archivierten Gesprächen laufend ergänzt. Wichtige, ausdrücklich genannte Fakten kommen ins dauerhafte Gedächtnis. Passwörter und Schlüssel bleiben außen vor, der Charakterprompt bleibt erhalten. Jeder Bereich lässt sich bearbeiten, komprimieren oder leeren, ohne den Gesprächsverlauf zu ändern.",
      "Сохранение персонажа включает обновление кратких долговременных и кратковременных сводок по активным и архивным разговорам. Явно сообщённые важные факты попадают в постоянную память. Пароли и ключи не сохраняются, а инструкции персонажа остаются без изменений. Каждый раздел памяти можно отредактировать, сжать или очистить без изменения истории разговоров.",
      "L’enregistrement d’un personnage active la mise à jour de résumés concis à long et à court terme à partir des conversations actives et archivées. Les faits importants énoncés explicitement vont dans la mémoire permanente. Les mots de passe et les clés sont exclus, et les instructions du personnage restent intactes. Chaque catégorie de mémoire peut être modifiée, condensée ou effacée sans modifier l’historique des conversations.",
      "Al guardar un personaje, se activan los resúmenes breves a largo y corto plazo, que se actualizan con conversaciones activas y archivadas. Los hechos importantes y explícitos pasan a la memoria permanente. No se guardan contraseñas ni claves, y se mantienen las instrucciones del personaje. Puedes editar, comprimir o borrar cada tipo de memoria sin cambiar el historial de conversaciones.",
      "Quando salvi un personaggio, si attivano aggiornamenti di riepiloghi concisi a lungo e breve termine dalle conversazioni attive e archiviate. I fatti importanti esplicitamente dichiarati vanno nella memoria permanente. Password e chiavi sono escluse e le istruzioni del personaggio restano intatte. Puoi modificare, comprimere o svuotare ogni ambito senza cambiare la cronologia delle conversazioni.",
      "Salvar um personagem ativa resumos compactos de longo e curto prazo, atualizados a partir de conversas ativas e arquivadas. Fatos importantes e explícitos vão para a memória permanente. Senhas e chaves são excluídas, e as instruções do personagem são preservadas. Você pode editar, compactar ou limpar cada tipo de memória sem alterar o histórico das conversas.",
      "캐릭터를 저장하면 진행 중이거나 보관된 대화에서 간결한 장기 및 단기 요약을 계속 업데이트합니다. 명시된 중요한 사실은 영구 메모리에 저장합니다. 비밀번호와 키는 저장하지 않으며 캐릭터 프롬프트도 그대로 유지됩니다. 대화 기록을 바꾸지 않고 메모리 범위별로 편집, 압축 또는 삭제할 수 있습니다."
    ]
  ],
  "translations": {
    "关闭窗口时": [
      "À la fermeture de la fenêtre",
      "Al cerrar la ventana",
      "Alla chiusura della finestra",
      "Ao fechar a janela",
      "창을 닫을 때"
    ],
    "点右上角关闭按钮后的行为": [
      "Action du bouton de fermeture en haut à droite",
      "Acción del botón de cierre de la esquina superior derecha",
      "Azione del pulsante di chiusura in alto a destra",
      "Ação do botão de fechar no canto superior direito",
      "오른쪽 위 닫기 버튼을 눌렀을 때의 동작"
    ],
    "隐藏到后台": [
      "Masquer en arrière-plan",
      "Ocultar en segundo plano",
      "Nascondi in background",
      "Ocultar em segundo plano",
      "백그라운드로 숨기기"
    ],
    "直接关闭进程": [
      "Quitter l’application",
      "Salir de la aplicación",
      "Esci dall’app",
      "Sair do aplicativo",
      "앱 종료"
    ],
    "插件市场": [
      "Boutique de plugins",
      "Mercado de plugins",
      "Marketplace dei plugin",
      "Loja de plugins",
      "플러그인 마켓"
    ],
    "市场": [
      "Boutique",
      "Mercado",
      "Marketplace",
      "Loja",
      "마켓"
    ],
    "安装或编写修改界面的插件": [
      "Installer ou créer des plugins qui modifient l’interface",
      "Instalar o crear plugins que modifiquen la interfaz",
      "Installa o crea plugin che modificano l’interfaccia",
      "Instalar ou criar plugins que modificam a interface",
      "인터페이스를 변경하는 플러그인을 설치하거나 작성하세요"
    ],
    "插件可以修改输入框、侧栏背景与界面其他部分；自己写、自己装。": [
      "Les plugins peuvent modifier la zone de saisie, le fond de la barre latérale et le reste de l’interface. Créez et installez vos propres plugins.",
      "Los plugins pueden modificar el cuadro de entrada, el fondo de la barra lateral y el resto de la interfaz. Crea e instala tus propios plugins.",
      "I plugin possono modificare la casella di input, lo sfondo della barra laterale e il resto dell’interfaccia. Crea e installa i tuoi plugin.",
      "Os plugins podem alterar a caixa de entrada, o fundo da barra lateral e o restante da interface. Crie e instale seus próprios plugins.",
      "플러그인은 입력창, 사이드바 배경 등 인터페이스를 변경할 수 있습니다. 직접 작성하고 설치하세요."
    ],
    "插件是本地代码，拥有与页面相同的界面权限。只安装你自己编写或信任的插件。": [
      "Les plugins sont du code local disposant des mêmes droits d’accès à l’interface que la page. Installez uniquement ceux que vous avez créés ou auxquels vous faites confiance.",
      "Los plugins son código local con los mismos permisos de interfaz que la página. Instala solo plugins que hayas creado o en los que confíes.",
      "I plugin sono codice locale con gli stessi permessi di accesso all’interfaccia della pagina. Installa solo plugin creati da te o di cui ti fidi.",
      "Os plugins são código local com as mesmas permissões de interface da página. Instale apenas plugins criados por você ou nos quais confia.",
      "플러그인은 페이지와 동일한 인터페이스 접근 권한을 가진 로컬 코드입니다. 직접 작성했거나 신뢰하는 플러그인만 설치하세요."
    ],
    "新建插件": [
      "Créer un plugin",
      "Crear plugin",
      "Crea plugin",
      "Criar plugin",
      "새 플러그인"
    ],
    "导入文件夹": [
      "Importer un dossier",
      "Importar carpeta",
      "Importa cartella",
      "Importar pasta",
      "폴더 가져오기"
    ],
    "导入压缩包": [
      "Importer une archive",
      "Importar archivo comprimido",
      "Importa archivio",
      "Importar arquivo compactado",
      "압축 파일 가져오기"
    ],
    "打开插件目录": [
      "Ouvrir le dossier des plugins",
      "Abrir carpeta de plugins",
      "Apri cartella dei plugin",
      "Abrir pasta de plugins",
      "플러그인 폴더 열기"
    ],
    "还没有插件。新建一个，或从文件夹 / 压缩包导入。": [
      "Aucun plugin pour le moment. Créez-en un ou importez un dossier ou une archive.",
      "Aún no hay plugins. Crea uno o importa una carpeta o un archivo comprimido.",
      "Non ci sono ancora plugin. Creane uno o importa una cartella o un archivio.",
      "Ainda não há plugins. Crie um ou importe uma pasta ou um arquivo compactado.",
      "아직 플러그인이 없습니다. 새로 만들거나 폴더 또는 압축 파일에서 가져오세요."
    ],
    "没有描述": [
      "Aucune description",
      "Sin descripción",
      "Nessuna descrizione",
      "Sem descrição",
      "설명 없음"
    ],
    "已启用": [
      "Activé",
      "Activado",
      "Attivato",
      "Ativado",
      "활성화됨"
    ],
    "已停用": [
      "Désactivé",
      "Desactivado",
      "Disattivato",
      "Desativado",
      "비활성화됨"
    ],
    "保存后立即生效": [
      "Les modifications s’appliquent dès l’enregistrement",
      "Los cambios se aplican al guardar",
      "Le modifiche si applicano al salvataggio",
      "As alterações entram em vigor ao salvar",
      "저장하면 즉시 적용됩니다"
    ],
    "{0} 个后台任务": [
      "{0} tâches en arrière-plan",
      "{0} tareas en segundo plano",
      "{0} attività in background",
      "{0} tarefas em segundo plano",
      "백그라운드 작업 {0}개"
    ],
    "展开后台任务": [
      "Développer les tâches en arrière-plan",
      "Expandir tareas en segundo plano",
      "Espandi attività in background",
      "Expandir tarefas em segundo plano",
      "백그라운드 작업 펼치기"
    ],
    "收起后台任务": [
      "Réduire les tâches en arrière-plan",
      "Contraer tareas en segundo plano",
      "Comprimi attività in background",
      "Recolher tarefas em segundo plano",
      "백그라운드 작업 접기"
    ],
    "文本框": [
      "Zone de texte",
      "Cuadro de texto",
      "Casella di testo",
      "Caixa de texto",
      "텍스트 상자"
    ],
    "输入框角色与显示": [
      "Caractère d'entrée et affichage",
      "Carácter de entrada y visualización",
      "Carattere di input e visualizzazione",
      "Caracteres de entrada e exibição",
      "입력 문자 및 표시"
    ],
    "输入框角色": [
      "Caractère d'entrée",
      "Carácter de entrada",
      "Carattere di input",
      "Carácter de entrada",
      "입력 문자"
    ],
    "显示角色": [
      "Afficher le caractère",
      "Mostrar carácter",
      "Mostra carattere",
      "Mostrar personagem",
      "캐릭터 표시"
    ],
    "呼吸动画": [
      "Animation de respiration",
      "Animación de respiración",
      "Animazione respiratoria",
      "Animação respiratória",
      "호흡 애니메이션"
    ],
    "角色大小": [
      "Taille des caractères",
      "Tamaño de carácter",
      "Dimensione carattere",
      "Tamanho dos caracteres",
      "문자 크기"
    ],
    "角色形象": [
      "Image de caractère",
      "Imagen del personaje",
      "Immagine carattere",
      "Imagem do personagem",
      "캐릭터 이미지"
    ],
    "字体": [
      "Police",
      "Fuente",
      "Font",
      "Fonte",
      "폰트"
    ],
    "搜索…": [
      "Chercher…",
      "Buscar…",
      "Ricerca…",
      "Procurar…",
      "검색…"
    ],
    "服务商与模型": [
      "Fournisseurs et modèles",
      "Proveedores y modelos",
      "Fornitori e modelli",
      "Fornecedores e modelos",
      "공급자 및 모델"
    ],
    "连接云端服务或本地模型，统一管理可用能力。": [
      "Connectez des services cloud ou des modèles locaux et gérez tout ce qui est disponible en un seul endroit.",
      "Conecte servicios en la nube o modelos locales y administre todo lo disponible en un solo lugar.",
      "Connetti servizi cloud o modelli locali e gestisci tutto ciò che è disponibile in un unico posto.",
      "Conecte serviços em nuvem ou modelos locais e gerencie tudo disponível em um só lugar.",
      "클라우드 서비스 또는 로컬 모델을 연결하고 한 곳에서 사용할 수있는 모든 것을 관리 할 수 있습니다."
    ],
    "0 个模型": [
      "0 modèles",
      "0 modelos",
      "0 modelli",
      "0 modelos",
      "0 모델"
    ],
    "{0} 个模型": [
      "{0} modèles",
      "{0} modelos",
      "{0} modelli",
      "{0} modelos",
      "모델 {0}개"
    ],
    "对话模型": [
      "Modèle de chat",
      "Modelo de chat",
      "Modello di chat",
      "Modelo de Chat",
      "채팅 모델"
    ],
    "主页会话默认使用的模型": [
      "Modéliser le chat principal utilise par défaut",
      "Modelar el chat principal que se usa de forma predeterminada",
      "Modello la chat principale utilizza per impostazione predefinita",
      "Modelo que o chat principal usa por padrão",
      "기본 채팅이 기본적으로 사용하는 모델"
    ],
    "同时运行的子代理数量（1–8）": [
      "Nombre de sous-agents en cours d'exécution à la fois (1-8)",
      "Número de subagentes ejecutándose a la vez (1-8)",
      "Numero di subagenti in esecuzione contemporaneamente (1-8)",
      "Número de subagentes em execução de uma só vez (1-8)",
      "한 번에 실행되는 하위 에이전트 수(1-8)"
    ],
    "每轮最多启动 8 个子代理": [
      "Jusqu'à 8 sous-agents par tour",
      "Hasta 8 subagentes por turno",
      "Fino a 8 subagenti per turno",
      "Até 8 subagentes por turno",
      "턴당 최대 하위 에이전트 8개"
    ],
    "插件": [
      "Plugins",
      "Complementos",
      "Plugin",
      "Plugins",
      "플러그인"
    ],
    "内置": [
      "Intégré",
      "Incorporado",
      "Integrato",
      "Embutido",
      "내장"
    ],
    "已安装": [
      "Installé",
      "Instalado",
      "Installare",
      "Instalado",
      "설치"
    ],
    "扩展类型": [
      "Types d'extensions",
      "Tipos de extensiones",
      "Tipi di estensione",
      "Tipos de extensão",
      "확장 유형"
    ],
    "已导入文档与配套资源": [
      "Documents et ressources importés",
      "Documentos y recursos importados",
      "Documenti e risorse importati",
      "Documentos e recursos importados",
      "가져온 문서 및 리소스"
    ],
    "已配置": [
      "Configuré",
      "Configurado",
      "Configurare",
      "Configurado",
      "구성된"
    ],
    "默认强调色": [
      "Accent par défaut",
      "Acento predeterminado",
      "Accento predefinito",
      "Acento predefinido",
      "기본 악센트"
    ],
    "柔和强调色": [
      "Accent doux",
      "Acento suave",
      "Accento morbido",
      "Sotaque suave",
      "부드러운 악센트"
    ],
    "高对比强调色": [
      "Accent très contrasté",
      "Acento de alto contraste",
      "Accento ad alto contrasto",
      "Acento de alto contraste",
      "고 대비 악센트"
    ],
    "为输入框选择一个小角色，预览会随设置实时更新。": [
      "Choisissez un petit caractère pour la zone de saisie; l'aperçu suit chaque changement.",
      "Elija un pequeño carácter para el cuadro de entrada; la vista previa sigue a cada cambio.",
      "Scegli un piccolo carattere per la casella di input; l'anteprima segue ogni modifica.",
      "Escolha um pequeno caractere para a caixa de entrada; a visualização segue cada alteração.",
      "입력 상자에 대한 작은 문자를 선택;미리보기는 모든 변경 사항을 따른다."
    ],
    "文本框角色 · 在设置 → 文本框中更换形象": [
      "Caractère d'entrée * modifiez son apparence dans Paramètres → Zone de texte",
      "Carácter de entrada * cambie su aspecto en Configuración → Cuadro de texto",
      "Carattere di input * cambia il suo aspetto in Impostazioni → Casella di testo",
      "Carácter de entrada * alterar o seu aspeto nas definições caixa de texto",
      "입력 문자·설정에서 모양을 변경하십시오."
    ],
    "等待桌面任务": [
      "En attente d'une tâche de bureau",
      "Esperando una tarea de escritorio",
      "In attesa di un'attività desktop",
      "Aguardando uma tarefa da área de trabalho",
      "데스크톱 작업 대기 중"
    ],
    "识别应用窗口": [
      "Trouver des fenêtres d'application",
      "Encontrar ventanas de aplicaciones",
      "Trovare app windows",
      "Encontrar janelas de aplicações",
      "앱 창 찾기"
    ],
    "切换目标窗口": [
      "Changer de fenêtre cible",
      "Ventana de destino de conmutación",
      "Finestra di destinazione di commutazione",
      "Janela de destino de comutação",
      "대상 창 전환"
    ],
    "读取桌面图标": [
      "Lecture des icônes du bureau",
      "Lectura de iconos de escritorio",
      "Lettura delle icone del desktop",
      "Leitura de ícones da área de trabalho",
      "바탕 화면 아이콘 읽기"
    ],
    "启动目标应用": [
      "Lancement de l'application",
      "Lanzamiento de la aplicación",
      "Avvio dell'app",
      "Lançamento da aplicação",
      "앱 실행"
    ],
    "观察屏幕": [
      "Écran d'observation",
      "Pantalla de observación",
      "Schermo di osservazione",
      "Ecrã de observação",
      "화면 관찰"
    ],
    "检测界面控件": [
      "Détection des contrôles d'interface",
      "Detección de controles de interfaz",
      "Rilevazione dei controlli dell'interfaccia",
      "Detecção de controlos de interface",
      "인터페이스 컨트롤 감지"
    ],
    "检测原生控件": [
      "Détection des contrôles natifs",
      "Detección de controles nativos",
      "Rilevamento dei controlli nativi",
      "Detecção de controlos nativos",
      "네이티브 컨트롤 감지"
    ],
    "正在执行操作": [
      "Exécution d'une action",
      "Realizando acción",
      "Esecuzione dell'azione",
      "Execução de acções",
      "행동 수행"
    ],
    "复核操作结果": [
      "Vérification du résultat",
      "Verificación del resultado",
      "Verifica risultato",
      "Verificação do resultado",
      "결과 확인"
    ],
    "任务开始后显示实际执行步骤。": [
      "Les étapes réelles apparaissent une fois qu'une tâche démarre.",
      "Los pasos reales aparecen una vez que se inicia una tarea.",
      "I passaggi effettivi vengono visualizzati all'avvio di un'attività.",
      "As etapas reais aparecem quando uma tarefa é iniciada.",
      "작업이 시작되면 실제 단계가 나타납니다."
    ],
    "观察不接管电脑；Ctrl+Alt+Esc 退出操控。": [
      "Observe sans prendre le relais ; Ctrl+Alt+Esc quitte le contrôle.",
      "Observa sin tomar el control; Ctrl+Alt+Esc finaliza el control.",
      "Osserva senza prendere il controllo; Ctrl+Alt+Esc termina il controllo.",
      "Observa sem assumir o controlo; Ctrl+Alt+Esc termina o controlo.",
      "제어하지 않고 관찰합니다. Ctrl+Alt+Esc로 제어를 종료합니다."
    ],
    "执行记录": [
      "Journal d'exécution",
      "Registro de ejecución",
      "Registro esecuzione",
      "Registo de execução",
      "실행 로그"
    ],
    "执行思考": [
      "Pensée d'exécution",
      "Pensamiento de ejecución",
      "Pensiero di esecuzione",
      "Pensamento de execução",
      "실행 사고"
    ],
    "独立于通用思考强度；对后续模型请求生效。": [
      "Séparé de la force de réflexion générale; s'applique aux demandes ultérieures.",
      "Separado de la fuerza de pensamiento general; se aplica a solicitudes posteriores.",
      "Separato dalla forza di pensiero generale; si applica alle richieste successive.",
      "Separado da força de pensamento geral; aplica-se a pedidos posteriores.",
      "일반적인 사고력과 분리;나중에 요청에 적용됩니다."
    ],
    "电脑操作状态": [
      "Statut de contrôle d'ordinateur",
      "Estado de control de la computadora",
      "Stato di controllo del computer",
      "Estado do controlo do computador",
      "컴퓨터 제어 상태"
    ],
    "当前应用窗口": [
      "Fenêtres d'application",
      "Ventanas de aplicación",
      "Finestre dell'applicazione",
      "Janelas de Aplicação",
      "응용 프로그램 창"
    ],
    "点击窗口查看截图，不会切换焦点或操作应用。": [
      "Cliquez sur une fenêtre pour la capturer sans changer de focus ni la contrôler.",
      "Haga clic en una ventana para capturarla sin cambiar el enfoque ni controlarla.",
      "Fare clic su una finestra per catturarla senza cambiare messa a fuoco o controllarla.",
      "Clique em uma janela para capturá-la sem mudar o foco ou controlá-la.",
      "창을 클릭하여 포커스를 전환하거나 제어하지 않고 캡처합니다."
    ],
    "刷新窗口": [
      "Actualiser les fenêtres",
      "Actualizar ventanas",
      "Aggiorna finestre",
      "Atualizar janelas",
      "창 새로 고침"
    ],
    "查找应用窗口": [
      "Trouver les fenêtres de l'application",
      "Buscar ventanas de aplicaciones",
      "Trova app windows",
      "Encontrar janelas da aplicação",
      "앱 창 찾기"
    ],
    "查找应用窗口…": [
      "Trouver les fenêtres de l'application…",
      "Buscar ventanas de aplicaciones…",
      "Trova app windows…",
      "Encontrar janelas da aplicação…",
      "앱 창 찾기…"
    ],
    "正在读取应用窗口…": [
      "Fenêtres de l'application de lecture…",
      "Lectura de ventanas de aplicaciones…",
      "Lettura app windows…",
      "Janelas da aplicação de leitura…",
      "앱 창 읽기…"
    ],
    "程序记忆": [
      "Mémoire de programme",
      "Memoria de programa",
      "Memoria di programma",
      "Memória do programa",
      "프로그램 메모리"
    ],
    "复用有效定位方式；界面变化后重新验证控件。": [
      "Réutilise les localisateurs fonctionnels; les contrôles sont revérifiés après les modifications de l'interface utilisateur.",
      "Reutiliza los localizadores que funcionan; los controles se vuelven a verificar después de los cambios en la interfaz de usuario.",
      "Riutilizza i localizzatori di lavoro; i controlli vengono nuovamente verificati dopo le modifiche dell'interfaccia utente.",
      "Reutiliza localizadores de trabalho; os controles são verificados novamente após alterações na interface do Usuário.",
      "작업 로케이터를 재사용;컨트롤은 사용자 인터페이스 변경 후 다시 확인됩니다."
    ],
    "插件完成定位后自动保存，无需手动配置。": [
      "Les localisateurs sont enregistrés automatiquement une fois qu'un plugin les trouve.",
      "Los localizadores se guardan automáticamente una vez que un complemento los encuentra.",
      "I localizzatori vengono salvati automaticamente una volta che un plugin li trova.",
      "Os localizadores são salvos automaticamente quando um plug-in os encontra.",
      "로케이터는 플러그인이 그들을 발견하면 자동으로 저장됩니다."
    ],
    "尚未记录程序定位方式": [
      "Pas encore de localisateurs enregistrés",
      "Aún no hay localizadores registrados",
      "Nessun localizzatore registrato ancora",
      "Ainda não foram registados localizadores",
      "아직 기록 된 로케이터 없음"
    ],
    "正在读取程序记忆…": [
      "Lecture de la mémoire du programme…",
      "Memoria del programa de lectura…",
      "Lettura della memoria del programma…",
      "Memória do programa de leitura…",
      "읽기 프로그램 메모리…"
    ],
    "全部清除": [
      "Tout effacer",
      "Borrar todo",
      "Cancella tutto",
      "Limpar tudo",
      "모두 지우기"
    ],
    "只清除此项": [
      "Effacer uniquement cet élément",
      "Borrar solo este artículo",
      "Cancella solo questo articolo",
      "Limpar apenas esta rubrica",
      "이 항목 만 지우십시오"
    ],
    "待验证": [
      "Non Vérifié",
      "No verificado",
      "Non verificato",
      "Não verificado",
      "확인되지 않은"
    ],
    "查看": [
      "Vue",
      "Vista",
      "Mostra",
      "Ver",
      "보기"
    ],
    "个控件": [
      "contrôles",
      "controles",
      "controllo",
      "controlos",
      "컨트롤"
    ],
    "已选择“智能”。是否生效以模型实际能力和后续请求反馈为准。": [
      "Intelligent est sélectionné. Que cela s'applique dépend du modèle.",
      "Smart está seleccionado. Si se aplica depende del modelo.",
      "Smart è selezionato. Se si applica dipende dal modello.",
      "Smart é seleccionado. A sua aplicação depende do modelo.",
      "스마트 선택. 적용 여부는 모델에 따라 다릅니다."
    ],
    "字号": [
      "Taille de la police",
      "Tamaño de fuente",
      "Dimensione carattere",
      "Tamanho da fonte",
      "전화번호"
    ],
    "输入框字体": [
      "Police d'entrée",
      "Fuente de entrada",
      "Carattere di input",
      "Fonte de entrada",
      "입력 글꼴"
    ],
    "界面字体": [
      "Police d'interface",
      "Fuente de interfaz",
      "Carattere interfaccia",
      "Fonte da Interface",
      "인터페이스 글꼴"
    ],
    "等宽": [
      "Monospace",
      "Monovolumen",
      "Monospace",
      "Monospace",
      "모노스페이스"
    ],
    "衬线": [
      "Empattement",
      "Serif",
      "Serif",
      "Serif",
      "세리프"
    ],
    "内置形象": [
      "Caractères intégrés",
      "Personajes incorporados",
      "Caratteri incorporati",
      "Caracteres incorporados",
      "내장 문자"
    ],
    "选择一项开始调整": [
      "Choisissez une section pour commencer",
      "Elige una sección para comenzar",
      "Scegli una sezione per iniziare",
      "Escolha uma seção para começar",
      "시작할 섹션 선택"
    ],
    "返回设置总览": [
      "Retour à l'aperçu des paramètres",
      "Volver a la descripción general de la configuración",
      "Torna alla panoramica delle impostazioni",
      "Voltar à visão geral das definições",
      "설정 개요로 돌아 가기"
    ],
    "字体家族": [
      "Famille de polices",
      "Familia tipográfica",
      "Famiglia di caratteri",
      "Família de fontes",
      "글꼴 가족"
    ],
    "输入文字使用的字体家族": [
      "Famille de polices pour le texte tapé",
      "Familia de fuentes para texto escrito",
      "Famiglia di caratteri per il testo digitato",
      "Família de fontes para texto digitado",
      "입력 된 텍스트의 글꼴 패밀리"
    ],
    "只影响消息输入框，不改变界面其他文字。": [
      "Affecte uniquement la saisie du message, pas le reste de l'interface.",
      "Afecta solo a la entrada del mensaje, no al resto de la interfaz.",
      "Influisce solo sull'input del messaggio, non sul resto dell'interfaccia.",
      "Afecta apenas a entrada da mensagem, não o resto da interface.",
      "나머지 인터페이스가 아닌 메시지 입력에만 영향을 줍니다."
    ],
    "选择图片": [
      "Choisissez l'image",
      "Elegir imagen",
      "Scegli immagine",
      "Escolher imagem",
      "이미지 선택"
    ],
    "使用内置": [
      "Utiliser intégré",
      "Usar incorporado",
      "Utilizzare built-in",
      "Utilização integrada",
      "내장 사용"
    ],
    "角色名字": [
      "Nom du personnage",
      "Nombre del personaje",
      "Nome carattere",
      "Nome do personagem",
      "문자 이름"
    ],
    "清空对话（不保留）": [
      "Conversation claire",
      "Conversación clara",
      "Chiara conversazione",
      "Conversa clara",
      "명확한 대화"
    ],
    "重置并继承摘要": [
      "Réinitialiser et hériter du résumé",
      "Restablecer y heredar resumen",
      "Reimposta ed eredita riepilogo",
      "Redefinir e herdar resumo",
      "요약 재설정 및 상속"
    ],
    "清除全部记忆": [
      "Effacer toute la mémoire",
      "Borrar toda la memoria",
      "Cancella tutta la memoria",
      "Limpar toda a memória",
      "모든 메모리 지우기"
    ],
    "清除全部记忆？": [
      "Effacer toute la mémoire?",
      "¿Borrar toda la memoria?",
      "Cancellare tutti i ricordi?",
      "Limpar toda a memória?",
      "모든 메모리를 지우시겠습니까?"
    ],
    "桌面窗口": [
      "Fenêtre du bureau",
      "Ventana de escritorio",
      "Finestra desktop",
      "Janela do ambiente de trabalho",
      "데스크탑 창"
    ],
    "设置壁纸": [
      "Définir le papier peint",
      "Establecer fondo de pantalla",
      "Imposta sfondo",
      "Definir papel de parede",
      "배경 화면 설정"
    ],
    "思考档位": [
      "Niveau de réflexion",
      "Nivel de pensamiento",
      "Livello di pensiero",
      "Nível de pensamento",
      "사고 수준"
    ],
    "目前外观": [
      "Look actuel",
      "Aspecto actual",
      "Aspetto attuale",
      "Aspecto actual",
      "현재 모습"
    ],
    "选择任务模式": [
      "Choisissez le mode de tâche",
      "Elija el modo de tarea",
      "Scegli modalità attività",
      "Escolha o modo de tarefa",
      "작업 모드 선택"
    ],
    "工作": [
      "Travail",
      "Trabajo",
      "Lavoro",
      "Trabalho",
      "일"
    ],
    "编程": [
      "Code",
      "Código",
      "Codice",
      "Código",
      "코드"
    ],
    "全能": [
      "Général",
      "Generalidades",
      "Generale",
      "Geral",
      "일반"
    ],
    "文档、论文与日常事务": [
      "Documents, recherche et travail quotidien",
      "Documentos, investigación y trabajo diario",
      "Documenti, ricerca e lavoro quotidiano",
      "Documentos, investigação e trabalho diário",
      "문서,연구 및 일상 업무"
    ],
    "开发、调试与代码审查": [
      "Développement, débogage et révision",
      "Desarrollo, depuración y revisión",
      "Sviluppo, debug e revisione",
      "Desenvolvimento, depuração e revisão",
      "개발,디버깅 및 검토"
    ],
    "工作、编程与桌面协作": [
      "Assistance sur le travail, le code et le bureau",
      "Asistencia de trabajo, código y escritorio",
      "Assistenza lavoro, codice e desktop",
      "Assistência ao trabalho, ao código e ao ambiente de trabalho",
      "작업,코드 및 데스크톱 지원"
    ],
    "整理资料、撰写文章，或制作一份文档…": [
      "Organiser une recherche, rédiger un article ou créer un document…",
      "Organice una investigación, escriba un artículo o cree un documento…",
      "Organizzare ricerche, scrivere un articolo o creare un documento…",
      "Organizar pesquisas, escrever um artigo ou criar um documento…",
      "연구 구성,기사 작성 또는 문서 작성…"
    ],
    "描述要开发的功能、修复的问题或审查的代码…": [
      "Décrire une fonctionnalité, un bug ou un code à revoir…",
      "Describe una característica, un error o código para revisar…",
      "Descrivere una caratteristica, un bug o un codice da rivedere…",
      "Descrever uma funcionalidade, um erro ou código a rever…",
      "검토 할 기능,버그 또는 코드 설명…"
    ],
    "说说你想完成的事…": [
      "Qu'aimeriez-vous accomplir?",
      "¿Qué te gustaría lograr?",
      "Cosa ti piacerebbe realizzare?",
      "O que gostaria de realizar?",
      "너는 무엇을 달성하고 싶는가텐데?"
    ],
    "移到工作区": [
      "Déplacer vers l'espace de travail",
      "Mover al espacio de trabajo",
      "Passa all'area di lavoro",
      "Mover para o espaço de trabalho",
      "작업 공간으로 이동"
    ],
    "移到底部": [
      "Déplacer vers le bas",
      "Mover al fondo",
      "Sposta in basso",
      "Mover para baixo",
      "아래로 이동"
    ],
    "底部面板": [
      "Panneau inférieur",
      "Panel inferior",
      "Pannello inferiore",
      "Painel inferior",
      "하단 패널"
    ],
    "调整底部面板高度": [
      "Redimensionner le panneau inférieur",
      "Cambiar el tamaño del panel inferior",
      "Ridimensiona il pannello inferiore",
      "Redimensionar o painel inferior",
      "하단 패널 크기 조정"
    ],
    "关闭底部面板": [
      "Fermer le panneau inférieur",
      "Cerrar el panel inferior",
      "Chiudere il pannello inferiore",
      "Fechar o painel inferior",
      "하단 패널 닫기"
    ],
    "切换面板高度": [
      "Basculer la hauteur du panneau",
      "Altura del panel de palanca",
      "Toggle pannello altezza",
      "Altura do painel de alternância",
      "패널 높이 전환"
    ],
    "复制终端输出": [
      "Copier la sortie du terminal",
      "Copie la salida del terminal",
      "Copia uscita terminale",
      "Copiar a saída do terminal",
      "터미널 출력 복사"
    ],
    "文件列表": [
      "Liste des fichiers",
      "Lista de archivos",
      "Elenco file",
      "Lista de ficheiros",
      "파일 목록"
    ],
    "文件更改": [
      "Modifications de fichier",
      "Cambios de archivo",
      "Modifiche file",
      "Alterações do ficheiro",
      "파일 변경"
    ],
    "网页成果": [
      "Page d'accueil",
      "Página web",
      "Pagina web",
      "Página Web",
      "웹 페이지"
    ],
    "生成文件": [
      "Fichier généré",
      "Archivo generado",
      "File generato",
      "Ficheiro gerado",
      "생성된 파일"
    ],
    "在工作区查看": [
      "Afficher dans l'espace de travail",
      "Ver en el espacio de trabajo",
      "Visualizza nell'area di lavoro",
      "Ver no espaço de trabalho",
      "작업 영역에서 보기"
    ],
    "收起文件列表": [
      "Réduire la liste des fichiers",
      "Contraer lista de archivos",
      "Comprimi elenco file",
      "Recolher lista de ficheiros",
      "파일 목록 축소"
    ],
    "已删除": [
      "Supprimé",
      "Suprimido",
      "Eliminare",
      "Suprimido",
      "삭제"
    ],
    "全自动执行": [
      "Exécution automatique",
      "Ejecución automática",
      "Esecuzione automatica",
      "Execução automática",
      "자동 실행"
    ],
    "开启全自动执行": [
      "Activer l'exécution automatique",
      "Habilitar la ejecución automática",
      "Abilita l'esecuzione automatica",
      "Activar a execução automática",
      "자동 실행 사용"
    ],
    "开启全自动执行？": [
      "Activer l'exécution automatique?",
      "¿Habilitar la ejecución automática?",
      "Abilita l'esecuzione automatica?",
      "Activar a execução automática?",
      "자동 실행을 활성화 하시겠습니까?"
    ],
    "开启并继续": [
      "Activer et continuer",
      "Habilitar y continuar",
      "Abilita e continua",
      "Ativar e continuar",
      "활성화 및 계속"
    ],
    "开启后，AI 将直接执行命令、修改或删除文件，以及操作浏览器和电脑，不再逐次请求审批。此设置会保留，并应用于后续任务与子代理。请仅在信任当前任务时开启；你可以随时从审批菜单切回逐次审批。": [
      "L'IA exécutera des commandes, modifiera ou supprimera des fichiers et contrôlera le navigateur et l'ordinateur sans approbation individuelle. Ce paramètre persiste pour les tâches et sous-agents ultérieurs. Activez-le uniquement pour les tâches en lesquelles vous avez confiance. Vous pouvez revenir aux approbations individuelles à tout moment.",
      "AI ejecutará comandos, cambiará o eliminará archivos y controlará el navegador y la computadora sin aprobaciones individuales. Esta configuración persiste para tareas y subagentes posteriores. Habilítelo solo para tareas en las que confíe. Puede volver a las aprobaciones individuales en cualquier momento.",
      "L'IA eseguirà comandi, modificherà o eliminerà i file e controllerà il browser e il computer senza approvazioni individuali. Questa impostazione persiste per le attività e le subagenti successive. Abilitalo solo per le attività di cui ti fidi. È possibile tornare alle approvazioni individuali in qualsiasi momento.",
      "A IA executará comandos, alterará ou excluirá arquivos e controlará o navegador e o computador sem aprovações individuais. Esta definição persiste para tarefas e subagentes posteriores. Habilite-o apenas para tarefas em que você confia. Pode voltar a recorrer a aprovações individuais a qualquer momento.",
      "인공지능은 개별 승인 없이 명령을 실행하고 파일을 변경 또는 삭제하며 브라우저와 컴퓨터를 제어합니다. 이 설정은 이후 작업 및 하위 에이전트에 대해 지속됩니다. 신뢰할 수 있는 작업에만 사용하도록 설정합니다. 언제든지 개별 승인으로 다시 전환할 수 있습니다."
    ],
    "确认此操作？": [
      "Confirmer cette action?",
      "¿Confirma esta acción?",
      "Confermare questa azione?",
      "Confirmar esta acção?",
      "이 작업을 확인 하시겠습니까?"
    ],
    "删除服务商？": [
      "Supprimer le fournisseur?",
      "Eliminar proveedor?",
      "Elimina provider?",
      "Excluir provedor?",
      "공급자를 삭제 하시겠습니까?"
    ],
    "删除模型？": [
      "Supprimer le modèle?",
      "Eliminar modelo?",
      "Elimina modello?",
      "Apagar o modelo?",
      "모델 삭제?"
    ],
    "删除壁纸？": [
      "Supprimer le fond d'écran?",
      "Eliminar fondo de pantalla?",
      "Eliminare lo sfondo?",
      "Apagar papel de parede?",
      "배경 화면을 삭제 하시겠습니까?"
    ],
    "删除规则？": [
      "Supprimer la règle?",
      "¿Eliminar regla?",
      "Elimina regola?",
      "Excluir regra?",
      "규칙을 삭제 하시겠습니까?"
    ],
    "永久删除会话？": [
      "Supprimer définitivement la conversation?",
      "¿Eliminar permanentemente la conversación?",
      "Eliminare definitivamente la conversazione?",
      "Excluir permanentemente a conversa?",
      "대화를 영구적으로 삭제 하시겠습니까?"
    ],
    "选择打开方式": [
      "Choisissez l'application",
      "Elija la aplicación",
      "Scegli applicazione",
      "Escolha a aplicação",
      "응용 프로그램 선택"
    ],
    "默认程序": [
      "Application par défaut",
      "Aplicación predeterminada",
      "Applicazione predefinita",
      "Aplicação predefinida",
      "기본 응용 프로그램"
    ],
    "记事本": [
      "Bloc-Notes",
      "Bloc de Notas",
      "Notes",
      "Bloco de notas",
      "메모장"
    ],
    "打开所在文件夹": [
      "Ouvrir le dossier contenant",
      "Abrir carpeta contenedora",
      "Apri la cartella contenente",
      "Abrir a pasta que contém",
      "포함 폴더 열기"
    ],
    "另存为": [
      "Enregistrer sous",
      "Guardar como",
      "Salva come",
      "Guardar como",
      "다른 이름으로 저장"
    ],
    "调整文件列表宽度": [
      "Redimensionner la liste des fichiers",
      "Cambiar el tamaño de la lista de archivos",
      "Ridimensiona elenco file",
      "Redimensionar lista de ficheiros",
      "파일 목록 크기 조정"
    ],
    "等待审批 · 尚未写入": [
      "En attente d'approbation * Non écrit",
      "Esperando aprobación * No por escrito",
      "In attesa di approvazione · Non scritto",
      "Aguardando aprovação * não escrito",
      "승인 대기 중*작성되지 않음"
    ],
    "已按当前审批模式允许": [
      "Autorisé par le mode d'approbation actuel",
      "Permitido por el modo de aprobación actual",
      "Consentito dalla modalità di approvazione corrente",
      "Permitido pelo modo de homologação actual",
      "현재 승인 모드에서 허용"
    ],
    "选择模型": [
      "Sélectionnez le modèle",
      "Seleccione modelo",
      "Seleziona modello",
      "Selecionar modelo",
      "모델 선택"
    ],
    "启用服务商": [
      "Activer le fournisseur",
      "Habilitar proveedor",
      "Abilita provider",
      "Activar fornecedor",
      "공급자 사용"
    ],
    "停用服务商": [
      "Désactiver le fournisseur",
      "Deshabilitar proveedor",
      "Disabilita provider",
      "Desactivar o fornecedor",
      "공급자 비활성화"
    ],
    "删除服务商": [
      "Supprimer le fournisseur",
      "Eliminar proveedor",
      "Elimina provider",
      "Excluir provedor",
      "공급자 삭제"
    ],
    "对话历史": [
      "Historique des conversations",
      "Historial de conversaciones",
      "Cronologia delle conversazioni",
      "Histórico de conversas",
      "대화 기록"
    ],
    "请先添加并启用模型服务商": [
      "Ajoutez et activez d'abord un fournisseur de modèle",
      "Agregue y habilite primero un proveedor de modelos",
      "Aggiungere e abilitare prima un provider di modelli",
      "Adicionar e habilitar um provedor de modelo primeiro",
      "먼저 모델 공급자 추가 및 활성화"
    ],
    "接口格式": [
      "Format de l'API",
      "Formato de API",
      "Formato API",
      "Formato API",
      "형식"
    ],
    "接口连接": [
      "Connexion",
      "Conexión",
      "Collegamento",
      "Ligação",
      "연결"
    ],
    "本地运行": [
      "Exécution locale",
      "Tiempo de ejecución local",
      "Runtime locale",
      "Tempo de execução Local",
      "로컬 런타임"
    ],
    "请求与响应": [
      "Demande et réponse",
      "Solicitud y respuesta",
      "Richiesta e risposta",
      "Pedido e resposta",
      "요청 및 응답"
    ],
    "识别设置": [
      "Paramètres de reconnaissance",
      "Configuración de reconocimiento",
      "Impostazioni di riconoscimento",
      "Definições de reconhecimento",
      "인식 설정"
    ],
    "添加服务商": [
      "Ajouter un fournisseur",
      "Agregar proveedor",
      "Aggiungi provider",
      "Adicionar fornecedor",
      "공급자 추가"
    ],
    "编辑服务商": [
      "Modifier le fournisseur",
      "Editar proveedor",
      "Modifica provider",
      "Editar Fornecedor",
      "공급자 편집"
    ],
    "保存服务商": [
      "Enregistrer le fournisseur",
      "Guardar proveedor",
      "Salva provider",
      "Salvar provedor",
      "공급자 저장"
    ],
    "模型配置": [
      "Configuration du modèle",
      "Configuración del modelo",
      "Configurazione del modello",
      "Configuração do modelo",
      "모델 구성"
    ],
    "移除模型": [
      "Supprimer le modèle",
      "Eliminar modelo",
      "Rimuovi modello",
      "Remover modelo",
      "모델 제거"
    ],
    "未命名模型": [
      "Modèle sans nom",
      "Modelo sin nombre",
      "Modello senza nome",
      "Modelo sem nome",
      "이름 없는 모델"
    ],
    "默认使用模型 ID": [
      "Par défaut à l'ID du modèle",
      "El valor predeterminado es ID de modelo",
      "Il valore predefinito è ID modello",
      "O padrão é ID do modelo",
      "기본값은 모델 아이디"
    ],
    "将对话移回主页": [
      "Ramener le chat à la vue principale",
      "Mover el chat de vuelta a la vista principal",
      "Sposta la chat alla vista principale",
      "Mover a conversa de volta para a vista principal",
      "채팅을 기본 보기로 다시 이동"
    ],
    "打开工作区入口": [
      "Lanceur d'espace de travail ouvert",
      "Abrir el iniciador del espacio de trabajo",
      "Apri workspace launcher",
      "Open workspace launcher",
      "작업 공간 실행기 열기"
    ],
    "工作区标签": [
      "Onglets de l'espace de travail",
      "Pestañas del espacio de trabajo",
      "Schede area di lavoro",
      "Separadores da área de trabalho",
      "작업 영역 탭"
    ],
    "关闭文件": [
      "Fermer les fichiers",
      "Cerrar archivos",
      "Chiudi file",
      "Fechar ficheiros",
      "파일 닫기"
    ],
    "关闭浏览器": [
      "Fermer le navigateur",
      "Cerrar navegador",
      "Chiudi browser",
      "Fechar navegador",
      "브라우저 닫기"
    ],
    "关闭终端": [
      "Fermer le terminal",
      "Cerrar terminal",
      "Chiudi terminale",
      "Fechar terminal",
      "터미널 닫기"
    ],
    "更改追踪": [
      "Suivre les modifications",
      "Siga los cambios",
      "Segui le modifiche",
      "Acompanhar as alterações",
      "변경 사항 따르기"
    ],
    "右侧工作区": [
      "Bon espace de travail",
      "Espacio de trabajo derecho",
      "Spazio di lavoro giusto",
      "Espaço de trabalho direito",
      "오른쪽 작업 공간"
    ],
    "展开右侧工作区": [
      "Espace de travail ouvert",
      "Espacio de trabajo abierto",
      "Apri spazio di lavoro",
      "Espaço de trabalho aberto",
      "작업 공간 열기"
    ],
    "收起右侧工作区": [
      "Fermer l'espace de travail",
      "Cerrar espacio de trabajo",
      "Chiudi area di lavoro",
      "Fechar espaço de trabalho",
      "작업 영역 닫기"
    ],
    "收起工作区": [
      "Fermer l'espace de travail",
      "Cerrar espacio de trabajo",
      "Chiudi area di lavoro",
      "Fechar espaço de trabalho",
      "작업 영역 닫기"
    ],
    "调整工作区宽度": [
      "Redimensionner l'espace de travail",
      "Cambiar el tamaño del espacio de trabajo",
      "Ridimensiona area di lavoro",
      "Redimensionar espaço de trabalho",
      "작업 공간 크기 조정"
    ],
    "侧边对话": [
      "Discussion latérale",
      "Chat lateral",
      "Chat laterale",
      "Bate-papo lateral",
      "사이드 채팅"
    ],
    "侧边对话消息": [
      "Message de discussion latéral",
      "Mensaje de chat lateral",
      "Messaggio di chat laterale",
      "Mensagem de chat lateral",
      "사이드 채팅 메시지"
    ],
    "浏览器": [
      "Navigateur",
      "Navegador",
      "Browser",
      "Navegador",
      "브라우저"
    ],
    "终端": [
      "Borne",
      "Terminal",
      "Terminale",
      "Terminal",
      "터미널"
    ],
    "会话文件": [
      "Fichiers de session",
      "Archivos de sesión",
      "File di sessione",
      "Ficheiros de sessão",
      "세션 파일"
    ],
    "筛选文件…": [
      "Filtrer les fichiers…",
      "Filtrar archivos…",
      "Filtra i file…",
      "Filtrar ficheiros…",
      "파일 필터링…"
    ],
    "筛选文件": [
      "Filtrer les fichiers",
      "Filtrar archivos",
      "Filtra i file",
      "Filtrar ficheiros",
      "파일 필터링"
    ],
    "打开的文件": [
      "Ouvrir des fichiers",
      "Abrir archivos",
      "Apri file",
      "Abrir ficheiros",
      "파일 열기"
    ],
    "新建文件": [
      "Nouveau fichier",
      "Nuevo archivo",
      "Nuovo file",
      "Novo ficheiro",
      "새 파일"
    ],
    "文件名称": [
      "Nom du fichier",
      "Nombre de archivo",
      "Nome file",
      "Nome do ficheiro",
      "파일 이름"
    ],
    "创建": [
      "Créer",
      "Crear",
      "Creare",
      "Criar",
      "만들기"
    ],
    "保存文件": [
      "Enregistrer le fichier",
      "Guardar archivo",
      "Salva file",
      "Guardar ficheiro",
      "파일 저장"
    ],
    "编辑 / 预览": [
      "Modifier / prévisualiser",
      "Editar / previsualizar",
      "Modifica / anteprima",
      "Editar / pré-visualizar",
      "편집/미리보기"
    ],
    "打开实时预览": [
      "Ouvrir l'aperçu en direct",
      "Abrir vista previa en vivo",
      "Apri anteprima live",
      "Abrir visualização ao vivo",
      "실시간 미리보기 열기"
    ],
    "生成中 · 尚未写入": [
      "Générer · non enregistré",
      "Generando · no guardado",
      "Generazione * non salvata",
      "Gerando * não salvo",
      "생성*저장되지 않음"
    ],
    "未保存": [
      "Non Enregistré",
      "Sin guardar",
      "Non salvato",
      "Não salvo",
      "저장되지 않은"
    ],
    "未写入": [
      "Non enregistré",
      "No guardado",
      "Non salvato",
      "Não salvo",
      "저장되지 않음"
    ],
    "部分预览": [
      "Aperçu partiel",
      "Vista previa parcial",
      "Anteprima parziale",
      "Pré-visualização parcial",
      "부분 미리보기"
    ],
    "磁盘已变化 · 草稿保留": [
      "Fichier modifié * brouillon conservé",
      "Archivo cambiado * borrador guardado",
      "File modificato * bozza mantenuta",
      "Ficheiro alterado * projecto mantido",
      "파일 변경*초안 유지"
    ],
    "此文件有未保存的修改。": [
      "Ce fichier a des modifications non enregistrées.",
      "Este archivo tiene cambios sin guardar.",
      "Questo file ha modifiche non salvate.",
      "Este ficheiro tem alterações não guardadas.",
      "이 파일에는 저장되지 않은 변경 사항이 있습니다."
    ],
    "保存并关闭": [
      "Enregistrer et fermer",
      "Guardar y cerrar",
      "Salva e chiudi",
      "Guardar e fechar",
      "저장 후 닫기"
    ],
    "放弃修改": [
      "Ignorer les modifications",
      "Descartar cambios",
      "Scartare le modifiche",
      "Rejeitar alterações",
      "변경 사항 삭제"
    ],
    "输入网址": [
      "Entrez l'URL",
      "Introduzca la URL",
      "Inserisci URL",
      "Inserir URL",
      "입력"
    ],
    "网址": [
      "Adresse URL",
      "URL",
      "URL",
      "URL",
      "2018 년"
    ],
    "打开网址": [
      "URL OUVERTE",
      "URL abierta",
      "Apri URL",
      "Abrir URL",
      "오픈"
    ],
    "正在加载…": [
      "Chargement…",
      "Cargando…",
      "Caricamento…",
      "Carregamento…",
      "로드 중…"
    ],
    "后退": [
      "Retour",
      "Atrás",
      "Indietro",
      "Voltar",
      "뒤로"
    ],
    "前进": [
      "En avant",
      "Adelante",
      "Avanti",
      "Avançar",
      "앞쪽으로"
    ],
    "清空输出": [
      "Sortie claire",
      "Salida clara",
      "Uscita chiara",
      "Saída clara",
      "명확한 산출"
    ],
    "停止命令": [
      "Commande d'arrêt",
      "Comando detener",
      "Comando Stop",
      "Comando Stop",
      "정지 명령"
    ],
    "终端命令": [
      "Commande du terminal",
      "Comando de terminal",
      "Comando terminale",
      "Comando do Terminal",
      "터미널 명령"
    ],
    "输入命令…": [
      "Entrer la commande…",
      "Ingrese el comando…",
      "Inserisci comando…",
      "Comando Enter…",
      "명령 입력…"
    ],
    "继续对话…": [
      "Continuer à discuter…",
      "Continuar chateando…",
      "Continua a chattare…",
      "Continuar a conversar…",
      "채팅 계속…"
    ],
    "操作浏览器": [
      "Utiliser le navigateur",
      "Usar navegador",
      "Usa browser",
      "Utilizar o browser",
      "브라우저 사용"
    ],
    "工作区": [
      "Espace de Travail",
      "Espacio de Trabajo",
      "Workspace",
      "Espaço de trabalho",
      "작업 공간"
    ],
    "显示": [
      "Affichage",
      "Pantalla",
      "Visualizzare",
      "Exposição",
      "전시"
    ],
    "文件": [
      "Fichier",
      "Archivo",
      "File",
      "Ficheiro",
      "파일"
    ],
    "编辑": [
      "Modifier",
      "Editar",
      "Modificare",
      "Editar",
      "편집"
    ],
    "视图": [
      "Vue",
      "Vista",
      "Mostra",
      "Ver",
      "보기"
    ],
    "帮助": [
      "Aide",
      "Ayuda",
      "Aiutare",
      "Ajuda",
      "도움말"
    ],
    "应用菜单": [
      "Menu d'application",
      "Menú de aplicaciones",
      "Menu applicazione",
      "Menu da aplicação",
      "응용 프로그램 메뉴"
    ],
    "上一会话": [
      "Discussion précédente",
      "Chat anterior",
      "Chat precedente",
      "Bate-papo anterior",
      "이전 채팅"
    ],
    "下一会话": [
      "Prochaine discussion",
      "Siguiente chat",
      "Prossima chat",
      "Próximo chat",
      "다음 채팅"
    ],
    "打开项目文件夹": [
      "Ouvrir le dossier du projet",
      "Abrir carpeta de proyecto",
      "Apri cartella progetto",
      "Abrir pasta do projecto",
      "프로젝트 폴더 열기"
    ],
    "添加附件": [
      "Ajouter des pièces jointes",
      "Agregar archivos adjuntos",
      "Aggiungi allegati",
      "Adicionar anexos",
      "첨부 파일 추가"
    ],
    "保存会话": [
      "Enregistrer le chat",
      "Guardar chat",
      "Salva chat",
      "Salvar bate-papo",
      "채팅 저장"
    ],
    "关闭窗口": [
      "Fermer la fenêtre",
      "Cerrar ventana",
      "Chiudi finestra",
      "Fechar janela",
      "창 닫기"
    ],
    "撤销": [
      "Annuler",
      "Deshacer",
      "Annullare",
      "Desfazer",
      "실행 취소"
    ],
    "撤销刚刚的行为": [
      "Restaurer la dernière annulation",
      "Restaurar última deshacer",
      "Ripristina ultimo annullamento",
      "Restaurar a última desfazer",
      "마지막 실행 취소 복원"
    ],
    "撤销本轮及后续对话": [
      "Annuler ce tour et les tours suivants",
      "Deshacer este turno y turnos posteriores",
      "Annulla questo turno e giri successivi",
      "Desfazer este turno e turnos posteriores",
      "이 턴 및 이후 턴을 취소합니다"
    ],
    "恢复对话和文件": [
      "Restaurer la conversation et les fichiers",
      "Restaurar conversaciones y archivos",
      "Ripristina conversazione e file",
      "Restaurar conversas e ficheiros",
      "대화 및 파일 복원"
    ],
    "对话撤销": [
      "Annulation de la conversation",
      "Deshacer conversación",
      "Conversazione annulla",
      "Desfazer conversa",
      "대화 실행 취소"
    ],
    "此回复没有文件快照，无法安全撤销": [
      "Aucun instantané de fichier n'est disponible pour cette réponse",
      "No hay una instantánea de archivo disponible para esta respuesta",
      "Nessun file snapshot è disponibile per questa risposta",
      "Nenhum instantâneo de arquivo está disponível para esta resposta",
      "이 회신에 사용할 수 있는 파일 스냅샷이 없습니다"
    ],
    "重做": [
      "Refaire",
      "Rehacer",
      "Rifare",
      "Refazer",
      "다시 실행"
    ],
    "剪切": [
      "Couper",
      "Corte",
      "Tagliare",
      "Cortar",
      "컷"
    ],
    "复制": [
      "Copier",
      "Copia",
      "Copia",
      "Cópia",
      "복사"
    ],
    "粘贴": [
      "Pâte",
      "Pasta",
      "Incollare",
      "Colar",
      "붙여넣기"
    ],
    "全选": [
      "Tout sélectionner",
      "Seleccionar todo",
      "Seleziona tutto",
      "Seleccionar tudo",
      "모두 선택"
    ],
    "侧边栏": [
      "Barre Latérale",
      "Barra Lateral",
      "Laterale",
      "Barra lateral",
      "사이드바"
    ],
    "浅色模式": [
      "Mode lumière",
      "Modo de luz",
      "Modalità luce",
      "Modo de luz",
      "라이트 모드"
    ],
    "放大": [
      "Zoom avant",
      "Acercar",
      "Ingrandire",
      "Zoom in",
      "확대"
    ],
    "缩小": [
      "Zoom arrière",
      "Alejar la imagen",
      "Zoom indietro",
      "Diminuir o Zoom",
      "축소"
    ],
    "实际大小": [
      "Taille réelle",
      "Tamaño real",
      "Dimensione reale",
      "Tamanho real",
      "실제 크기"
    ],
    "切换全屏": [
      "Basculer en plein écran",
      "Alternar pantalla completa",
      "Attiva / disattiva schermo intero",
      "Alternar ecrã completo",
      "전체 화면 전환"
    ],
    "关于 Aelunae": [
      "À propos d'Aelunae",
      "Acerca de Aelunae",
      "Informazioni su Aelunae",
      "Sobre Aelunae",
      "Aelunae 소개"
    ],
    "第三方许可": [
      "Licences tierces",
      "Licencias de terceros",
      "Licenze di terze parti",
      "Licenças de terceiros",
      "타사 라이선스"
    ],
    "子代理": [
      "Sous-Agents",
      "Subagentes",
      "Subagent",
      "Subagentes",
      "서브 에이전트"
    ],
    "子代理设置": [
      "Paramètres du sous-agent",
      "Configuración del subagente",
      "Impostazioni subagente",
      "Definições do subagente",
      "하위 에이전트 설정"
    ],
    "启用子代理": [
      "Activer les sous-agents",
      "Habilitar subagentes",
      "Abilita subagenti",
      "Activar subagentes",
      "하위 에이전트 사용"
    ],
    "子代理模型": [
      "Modèle de sous-agent",
      "Modelo de subagente",
      "Modello subagente",
      "Modelo subagente",
      "서브 에이전트 모델"
    ],
    "跟随主模型": [
      "Utiliser le modèle principal",
      "Utilice el modelo principal",
      "Utilizzare il modello principale",
      "Utilizar o modelo principal",
      "메인 모델 사용"
    ],
    "最大并行数": [
      "Tâches parallèles maximales",
      "Máximo de tareas paralelas",
      "Max attività parallele",
      "Tarefas paralelas máximas",
      "최대 병렬 작업"
    ],
    "偏好": [
      "Préférences",
      "Preferencias",
      "Preferenza",
      "Preferências",
      "기본 설정"
    ],
    "数据": [
      "Données",
      "Datos",
      "Dati",
      "Dados",
      "데이터"
    ],
    "搜索设置": [
      "Rechercher un réglage",
      "Buscar ajustes",
      "Cerca impostazioni",
      "Buscar configurações",
      "설정 검색"
    ],
    "通用": [
      "Général",
      "Generalidades",
      "Generale",
      "Geral",
      "일반"
    ],
    "MCP 服务": [
      "Serveurs MCP",
      "Servidores MCP",
      "Server MCP",
      "Servidores MCP",
      "서버"
    ],
    "启动": [
      "Démarrage",
      "Puesta en marcha",
      "Avvio",
      "Arranque",
      "시작"
    ],
    "主题与配色": [
      "Thème et couleurs",
      "Tema y colores",
      "Tema e colori",
      "Tema e cores",
      "테마 및 색상"
    ],
    "界面主题与强调色": [
      "Thème d'interface et couleur d'accentuation",
      "Tema de la interfaz y color de acento",
      "Tema dell'interfaccia e colore accento",
      "Tema da Interface e cor de destaque",
      "인터페이스 테마 및 악센트 색상"
    ],
    "深色或浅色界面，以及界面强调色。": [
      "Une interface sombre ou claire, plus sa couleur d'accentuation.",
      "Una interfaz oscura o clara, más su color de acento.",
      "Un'interfaccia scura o chiara, più il suo colore accento.",
      "Uma interface escura ou clara, além de sua cor de destaque.",
      "어둡거나 밝은 인터페이스,플러스 악센트 색상."
    ],
    "桌面行为": [
      "Comportement du bureau",
      "Comportamiento del escritorio",
      "Comportamento del desktop",
      "Comportamento do ambiente de trabalho",
      "데스크톱 동작"
    ],
    "并行执行": [
      "Exécution parallèle",
      "Ejecución paralela",
      "Esecuzione parallela",
      "Execução paralela",
      "병렬 실행"
    ],
    "界面语言": [
      "Langue de l'interface",
      "Idioma de la interfaz",
      "Lingua dell'interfaccia",
      "Língua da Interface",
      "인터페이스 언어"
    ],
    "切换后立即应用到整个应用": [
      "S'applique immédiatement à l'ensemble de l'application",
      "Se aplica a toda la aplicación de inmediato",
      "Si applica immediatamente all'intera app",
      "Aplica-se imediatamente a toda a aplicação",
      "즉시 전체 응용 프로그램에 적용"
    ],
    "留空时跟随当前会话的主模型": [
      "Laissez vide pour utiliser le modèle de conversation",
      "Déjelo en blanco para usar el modelo de conversación",
      "Lasciare vuoto per utilizzare il modello di conversazione",
      "Deixar em branco para utilizar o modelo de conversação",
      "대화 모델을 사용하려면 비워 둡니다"
    ],
    "上次消息的计划": [
      "Planifiez à partir d'avant votre dernier message",
      "Planifica desde antes de tu último mensaje",
      "Pianifica da prima del tuo ultimo messaggio",
      "Planeje antes da sua última mensagem",
      "마지막 메시지 전 계획"
    ],
    "查看全部": [
      "Tout voir",
      "Ver todo",
      "Vedi tutti",
      "Ver todos",
      "모두 보기"
    ],
    "桌面应用": [
      "Application de bureau",
      "Aplicación de escritorio",
      "App desktop",
      "Aplicação Desktop",
      "데스크톱 앱"
    ],
    "柔和": [
      "Doux",
      "Suave",
      "Morbido",
      "Soft",
      "부드러운"
    ],
    "高对比": [
      "Contraste élevé",
      "Alto contraste",
      "Alto contrasto",
      "Alto contraste",
      "높은 대비"
    ],
    "登录系统后如何启动 Aelunae": [
      "Comment Aelunae commence après votre connexion",
      "Cómo comienza Aelunae después de iniciar sesión",
      "Come Aelunae inizia dopo l'accesso",
      "Como o Aelunae começa depois de iniciar sessão",
      "로그인 후 Aelunae가 시작하는 방법"
    ],
    "子代理以只读方式访问文件、网页与 Skills，并行处理独立任务。": [
      "Les agents enfants lisent les fichiers, le Web et les compétences, gérant des tâches indépendantes en parallèle.",
      "Los agentes secundarios leen archivos, la web y Habilidades, manejando tareas independientes en paralelo.",
      "Gli agenti figlio leggono i file, il Web e le competenze, gestendo attività indipendenti in parallelo.",
      "Os agentes filhos lêem ficheiros, a web e as competências, manipulando tarefas independentes em paralelo.",
      "자식 에이전트는 파일,웹 및 기술을 읽고 독립적 인 작업을 병렬로 처리합니다."
    ],
    "子代理只读取文件、网页与 Skills，可并行处理独立任务。": [
      "Les agents enfants lisent les fichiers, le Web et les compétences, et peuvent travailler sur des tâches indépendantes en parallèle.",
      "Los agentes secundarios leen archivos, la web y habilidades, y pueden trabajar en tareas independientes en paralelo.",
      "Gli agenti figlio leggono i file, il Web e le competenze e possono lavorare su attività indipendenti in parallelo.",
      "Os agentes filhos lêem ficheiros, a web e as competências e podem trabalhar em tarefas independentes em paralelo.",
      "자식 에이전트는 파일,웹 및 기술을 읽고 병렬로 독립적 인 작업을 수행 할 수 있습니다."
    ],
    "简体中文": [
      "Chinois Simplifié",
      "Chino Simplificado",
      "Cinese semplificato",
      "Chinês Simplificado",
      "중국어 간체"
    ],
    "日本語": [
      "Japonais",
      "Japonés",
      "Giapponese",
      "Japonês",
      "일본어"
    ],
    "主题与配色。": [
      "Thème et couleurs.",
      "Tema y colores.",
      "Tema e colori.",
      "Tema e cores.",
      "테마 및 색상."
    ],
    "界面按钮与选中状态使用的强调色": [
      "Accent utilisé par les boutons et les états sélectionnés",
      "Acento utilizado por botones y estados seleccionados",
      "Accento utilizzato dai pulsanti e dagli stati selezionati",
      "Acento usado por botões e estados selecionados",
      "버튼 및 선택한 상태에서 사용되는 악센트"
    ],
    "长时间对话达到阈值时自动摘要并接续到新会话，旧会话归档": [
      "Résume les longues conversations au seuil et se poursuit dans une nouvelle session, archivant l'ancienne",
      "Resume largas conversaciones en el umbral y continúa en una nueva sesión, archivando la anterior",
      "Riassume lunghe conversazioni sulla soglia e continua in una nuova sessione, archiviando quella vecchia",
      "Resume longas conversas no limiar e continua em uma nova sessão, arquivando a antiga",
      "임계값에서 긴 대화를 요약하고 새 세션에서 계속 진행하며 이전 세션을 보관합니다"
    ],
    "允许模型把独立任务交给子代理并行处理": [
      "Laissez le modèle remettre des tâches indépendantes aux agents enfants en parallèle",
      "Deje que el modelo entregue tareas independientes a agentes secundarios en paralelo",
      "Lascia che il modello invii attività indipendenti agli agenti figlio in parallelo",
      "Deixe o modelo entregar tarefas independentes aos agentes filhos em paralelo",
      "모델이 독립적 인 작업을 자식 에이전트에 병렬로 전달하도록하십시오"
    ],
    "暂无 MCP 服务": [
      "Pas encore de serveurs MCP",
      "Aún no hay servidores MCP",
      "Nessun server MCP ancora",
      "Ainda não existem servidores MCP",
      "아직 서버 없음"
    ],
    "从已导入插件读取": [
      "Importation à partir des plugins installés",
      "Importar desde complementos instalados",
      "Importazione da plugin installati",
      "Importar de plugins instalados",
      "설치된 플러그인에서 가져오기"
    ],
    "思考": [
      "Penser",
      "Pensando",
      "Pensiero",
      "Pensamento",
      "생각"
    ],
    "正在回复": [
      "Répondre",
      "Respondiendo",
      "Rispondere",
      "Resposta",
      "응답"
    ],
    "正在调用工具": [
      "Exécution d'un outil",
      "Ejecutar una herramienta",
      "Esecuzione di uno strumento",
      "Executando uma ferramenta",
      "도구 실행"
    ],
    "正在启动": [
      "Démarrage",
      "Comenzando",
      "Partenza",
      "Início",
      "시작"
    ],
    "读取文件": [
      "Lire le fichier",
      "Leer archivo",
      "Leggi file",
      "Ler ficheiro",
      "파일 읽기"
    ],
    "浏览目录": [
      "Parcourir l'annuaire",
      "Examinar directorio",
      "Sfoglia directory",
      "Procurar directório",
      "검색 디렉토리"
    ],
    "写入文件": [
      "Écrire un fichier",
      "Escribir archivo",
      "Scrivi file",
      "Escrever ficheiro",
      "파일 쓰기"
    ],
    "编辑文件": [
      "Modifier le fichier",
      "Editar archivo",
      "Modifica file",
      "Editar ficheiro",
      "파일 편집"
    ],
    "运行命令": [
      "Exécuter la commande",
      "Ejecutar comando",
      "Esegui comando",
      "Comando Executar",
      "실행 명령"
    ],
    "搜索网页": [
      "Rechercher sur le web",
      "Buscar en la web",
      "Ricerca web",
      "Pesquisar web",
      "웹 검색"
    ],
    "读取网页": [
      "Lire la page web",
      "Leer página web",
      "Leggi la pagina web",
      "Ler página web",
      "웹 페이지 읽기"
    ],
    "操作电脑": [
      "Action informatique",
      "Acción de la computadora",
      "Azione del computer",
      "Acção Informática",
      "컴퓨터 동작"
    ],
    "读取 Skills": [
      "Compétences en Lecture",
      "Habilidades de Lectura",
      "Capacità di lettura",
      "Competências De Leitura",
      "읽기 기술"
    ],
    "更新记忆": [
      "Mettre à jour la mémoire",
      "Memoria de actualización",
      "Aggiorna memoria",
      "Atualizar memória",
      "메모리 업데이트"
    ],
    "更新计划": [
      "Mettre à jour le plan",
      "Plan de actualización",
      "Piano di aggiornamento",
      "Plano de actualização",
      "업데이트 계획"
    ],
    "执行计划": [
      "Plan de tâches",
      "Plan de tareas",
      "Piano attività",
      "Plano de Tarefas",
      "작업 계획"
    ],
    "任务运行": [
      "Exécution des tâches",
      "Ejecución de tareas",
      "Esecuzione attività",
      "Execução de Tarefas",
      "작업 실행"
    ],
    "轮次上限、请求重试、执行时限和验证策略。新设置从下一项任务生效。": [
      "Limites rondes, tentatives de requête, délais d'exécution et validation. Les modifications s'appliquent à la tâche suivante.",
      "Límites de rondas, reintentos de solicitudes, tiempos de espera de ejecución y validación. Los cambios se aplican a la siguiente tarea.",
      "Limiti di round, tentativi di richiesta, timeout di esecuzione e convalida. Le modifiche si applicano all'attività successiva.",
      "Limites de arredondamento, novas tentativas de pedido, tempos limite de execução e validação. As alterações aplicam-se à próxima tarefa.",
      "라운드 제한,요청 재시도,실행 시간 초과 및 유효성 검사. 변경 사항은 다음 작업에 적용됩니다."
    ],
    "最大轮次": [
      "Nombre maximal de tours",
      "Rondas máximas",
      "Giri massimi",
      "Número máximo de rondas",
      "최대 라운드"
    ],
    "单项任务允许的模型响应轮数": [
      "Réponses de modèle autorisées par tâche",
      "Respuestas de modelos permitidas por tarea",
      "Risposte del modello consentite per attività",
      "Respostas do modelo permitidas por tarefa",
      "작업당 허용되는 모델 응답"
    ],
    "无限制": [
      "Illimité",
      "Ilimitado",
      "Illimitato",
      "Ilimitado",
      "무제한"
    ],
    "请求重试": [
      "Demander de nouvelles tentatives",
      "Solicitar reintentos",
      "Richiesta tentativi",
      "Novas tentativas de pedido",
      "요청 재시도"
    ],
    "次": [
      "fois",
      "tiempos",
      "tempo",
      "vezes",
      "시간"
    ],
    "退避起点": [
      "Délai initial de nouvelle tentative",
      "Retraso en el reintento inicial",
      "Ritardo iniziale di riprova",
      "Atraso inicial de repetição",
      "초기 재시도 지연"
    ],
    "最大退避": [
      "Délai maximal de nouvelle tentative",
      "Retraso máximo de reintento",
      "Ritardo massimo di riprova",
      "Atraso máximo de repetição",
      "최대 재시도 지연"
    ],
    "单次请求时限": [
      "Délai de demande",
      "Tiempo de espera de solicitud",
      "Timeout richiesta",
      "Tempo limite do pedido",
      "요청 시간 초과"
    ],
    "默认命令时限": [
      "Délai d'expiration de la commande par défaut",
      "Tiempo de espera del comando predeterminado",
      "Timeout di comando predefinito",
      "Tempo limite de comando predefinido",
      "기본 명령 시간 초과"
    ],
    "整项任务时限": [
      "Délai d'expiration de la tâche",
      "Tiempo de espera de la tarea",
      "Timeout attività",
      "Tempo limite da tarefa",
      "작업 시간 초과"
    ],
    "编辑后自动诊断": [
      "Diagnostics après modifications",
      "Diagnósticos después de las ediciones",
      "Diagnostica dopo le modifiche",
      "Diagnóstico após edições",
      "편집 후 진단"
    ],
    "文件读取缓存": [
      "Cache de lecture de fichier",
      "Caché de lectura de archivos",
      "Cache di lettura file",
      "Cache de leitura de ficheiros",
      "파일 읽기 캐시"
    ],
    "请求选择": [
      "Demande de choix",
      "Solicitar elección",
      "Richiesta scelta",
      "Escolha do pedido",
      "선택 요청"
    ],
    "调用 MCP": [
      "Appelez le MCP",
      "Llame a MCP",
      "Chiama MCP",
      "Chamada MCP",
      "전화"
    ],
    "分配子任务": [
      "Déléguer des tâches",
      "Delegar tareas",
      "Delegare compiti",
      "Delegar tarefas",
      "작업 위임"
    ],
    "复制工具结果": [
      "Résultat de l'outil de copie",
      "Resultado de la herramienta Copiar",
      "Copia risultato strumento",
      "Copiar o resultado da ferramenta",
      "복사 도구 결과"
    ],
    "工具结果已复制": [
      "Résultat de l'outil copié",
      "Resultado de la herramienta copiado",
      "Risultato dello strumento copiato",
      "Resultado da ferramenta copiado",
      "도구 결과 복사"
    ],
    "展开或收起过程": [
      "Développer ou réduire les étapes",
      "Expandir o contraer pasos",
      "Espandere o comprimere i passaggi",
      "Expandir ou recolher etapas",
      "단계 확장 또는 축소"
    ],
    "需要你的选择": [
      "Votre choix est nécessaire",
      "Su elección es necesaria",
      "La vostra scelta è necessaria",
      "Sua escolha é necessária",
      "당신의 선택이 필요합니다"
    ],
    "可多选": [
      "Choix multiples autorisés",
      "Múltiples opciones permitidas",
      "Scelte multiple consentite",
      "Múltiplas opções permitidas",
      "허용되는 다수 선택"
    ],
    "请选择一项": [
      "Sélectionnez une option",
      "Seleccione una opción",
      "Seleziona un'opzione",
      "Selecione uma opção",
      "하나의 옵션을 선택"
    ],
    "其他想法或补充内容…": [
      "Autres pensées ou détails…",
      "Otros pensamientos o detalles…",
      "Altri pensieri o dettagli…",
      "Outras reflexões ou pormenores…",
      "다른 생각이나 세부 사항…"
    ],
    "填写回答…": [
      "Entrez votre réponse…",
      "Ingrese su respuesta…",
      "Inserisci la tua risposta…",
      "Introduza a sua resposta…",
      "답변 입력…"
    ],
    "已回答": [
      "Répondu",
      "Contestado",
      "Rispondere",
      "Respondido",
      "대답"
    ],
    "快捷入口": [
      "Raccourcis",
      "Atajos",
      "Scorciatoia",
      "Atalhos",
      "단축키"
    ],
    "新对话": [
      "Nouveau chat",
      "Nuevo chat",
      "Nuova chat",
      "Novo chat",
      "새로운 채팅"
    ],
    "置顶": [
      "Épinglé",
      "Anclado",
      "Appuntare",
      "Fixado",
      "고정"
    ],
    "置顶会话": [
      "Épingler le chat",
      "Pin de chat",
      "Pin chat",
      "Pin chat",
      "핀 채팅"
    ],
    "取消置顶": [
      "Détacher le chat",
      "Desanclar chat",
      "Disattiva chat",
      "Unpin chat",
      "채팅 고정 해제"
    ],
    "会话列表": [
      "Conversations",
      "Conversaciones",
      "Conversazione",
      "Conversações",
      "대화"
    ],
    "默认": [
      "Par Défaut",
      "Por defecto",
      "Predefinito",
      "Defeito",
      "기본값"
    ],
    "更多操作": [
      "Plus d'actions",
      "Más acciones",
      "Altre azioni",
      "Mais acções",
      "더 많은 작업"
    ],
    "会话操作": [
      "Actions de discussion",
      "Acciones de chat",
      "Azioni chat",
      "Acções de Chat",
      "채팅 작업"
    ],
    "重命名": [
      "Renommer",
      "Renombrar",
      "Rinominare",
      "Mudar o nome",
      "이름 바꾸기"
    ],
    "文件视图": [
      "Fichiers",
      "Archivos",
      "File",
      "Ficheiros",
      "파일"
    ],
    "复制会话 ID": [
      "Copier l'identifiant du chat",
      "Copiar ID de chat",
      "Copia ID chat",
      "Copiar ID do chat",
      "채팅 아이디 복사"
    ],
    "会话 ID 已复制": [
      "Identifiant de discussion copié",
      "ID de chat copiado",
      "ID chat copiato",
      "ID do Chat copiado",
      "채팅 아이디 복사"
    ],
    "在资源管理器打开": [
      "Ouvrir dans l'Explorateur",
      "Abrir en el Explorador",
      "Apri in Explorer",
      "Abrir no Explorer",
      "탐색기에서 열기"
    ],
    "删除后无法恢复。": [
      "La suppression ne peut pas être annulée.",
      "La eliminación no se puede deshacer.",
      "La cancellazione non può essere annullata.",
      "A eliminação não pode ser anulada.",
      "삭제는 취소할 수 없습니다."
    ],
    "收起侧栏": [
      "Réduire la barre latérale",
      "Contraer barra lateral",
      "Collapse sidebar",
      "Recolher a barra lateral",
      "사이드바 축소"
    ],
    "展开侧栏": [
      "Développer la barre latérale",
      "Expandir barra lateral",
      "Espandi barra laterale",
      "Expandir a barra lateral",
      "사이드바 확장"
    ],
    "调整会话栏宽度": [
      "Redimensionner la barre latérale",
      "Cambiar el tamaño de la barra lateral",
      "Ridimensiona barra laterale",
      "Redimensionar a barra lateral",
      "사이드바 크기 조정"
    ],
    "在快捷选择中显示": [
      "Afficher dans le sélecteur de modèle",
      "Mostrar en selector de modelos",
      "Mostra nel selettore di modelli",
      "Mostrar no seletor de modelos",
      "모델 선택기에 표시"
    ],
    "在快捷选择中隐藏": [
      "Masquer du sélecteur de modèle",
      "Ocultar del selector de modelos",
      "Nascondi dal selettore di modelli",
      "Ocultar do seletor de modelos",
      "모델 선택기에서 숨기기"
    ],
    "已导入": [
      "Importé",
      "Importado",
      "Importare",
      "Importados",
      "수입"
    ],
    "附属模型": [
      "Modèle auxiliaire",
      "Modelo auxiliar",
      "Modello ausiliario",
      "Modelo auxiliar",
      "보조 모델"
    ],
    "墨色": [
      "Encre",
      "Tinta",
      "Inchiostro",
      "Tinta",
      "잉크"
    ],
    "石墨": [
      "Graphite",
      "Grafito",
      "Grafite",
      "Grafite",
      "그래파이트"
    ],
    "纸张": [
      "Papier",
      "Papel",
      "Carta",
      "Papel",
      "종이"
    ],
    "云雾": [
      "Nuage",
      "Nube",
      "Cloud",
      "Cloud",
      "클라우드"
    ],
    "会话": [
      "Discussions",
      "Chats",
      "Chat",
      "Chats",
      "채팅"
    ],
    "我能为你做些什么？": [
      "Que puis-je faire pour toi?",
      "¿Qué puedo hacer por ti?",
      "Cosa posso fare per te?",
      "O que posso fazer por si?",
      "내가 당신을 위해 무엇을 할 수 있습니까?"
    ],
    "切换到深色模式": [
      "Passer en mode sombre",
      "Cambiar al modo oscuro",
      "Passa alla modalità scura",
      "Mudar para o modo escuro",
      "어두운 모드로 전환"
    ],
    "切换到浅色模式": [
      "Passer en mode lumière",
      "Cambiar al modo de luz",
      "Passare alla modalità luce",
      "Mudar para o modo de luz",
      "조명 모드로 전환"
    ],
    "执行过程": [
      "Exécution",
      "Ejecución",
      "Esecuzione",
      "Execução",
      "실행"
    ],
    "思考内容": [
      "Raisonnement",
      "Razonamiento",
      "Ragionamento",
      "Raciocínio",
      "추론"
    ],
    "服务商": [
      "Fournisseur",
      "Proveedor",
      "Provider",
      "Fornecedor",
      "제공자"
    ],
    "模型": [
      "Modèle",
      "Modelo",
      "Modello",
      "Modelo",
      "모델"
    ],
    "全部": [
      "Tous",
      "Todos",
      "Tutto",
      "Todos",
      "모두"
    ],
    "全部归档": [
      "Toutes les archives",
      "Todos los archivos",
      "Tutti gli archivi",
      "Todos os arquivos",
      "모든 아카이브"
    ],
    "独立会话": [
      "Chats autonomes",
      "Chats independientes",
      "Chat standalone",
      "Chats independentes",
      "독립형 채팅"
    ],
    "搜索归档会话": [
      "Rechercher dans les discussions archivées",
      "Buscar chats archivados",
      "Cerca chat archiviate",
      "Pesquisar chats arquivados",
      "보관된 채팅 검색"
    ],
    "重命名会话": [
      "Renommer le chat",
      "Renombrar chat",
      "Rinomina chat",
      "Mudar o nome do chat",
      "채팅 이름 바꾸기"
    ],
    "会话名称": [
      "Nom du chat",
      "Nombre del chat",
      "Nome chat",
      "Nome do Chat",
      "채팅 이름"
    ],
    "壁纸": [
      "Papier Peint",
      "Papel Pintado",
      "Wallpaper",
      "Papel de parede",
      "벽지"
    ],
    "选择你的背景": [
      "Choisissez votre arrière-plan",
      "Elige tu fondo",
      "Scegli il tuo sfondo",
      "Escolha o seu fundo",
      "배경 선택"
    ],
    "壁纸类型": [
      "Type de papier peint",
      "Tipo de papel tapiz",
      "Tipo di sfondo",
      "Tipo de papel de parede",
      "벽지 유형"
    ],
    "静态": [
      "L'Image",
      "Imagen",
      "Immagine",
      "Imagem",
      "이미지"
    ],
    "视频": [
      "Vidéo",
      "Vídeo",
      "Video",
      "Vídeo",
      "비디오"
    ],
    "网页": [
      "Page d'accueil",
      "Página web",
      "Pagina web",
      "Página Web",
      "웹 페이지"
    ],
    "无壁纸": [
      "Pas de papier peint",
      "Sin papel tapiz",
      "Niente carta da parati",
      "Sem papel de parede",
      "벽지 없음"
    ],
    "新建壁纸": [
      "Nouveau fond d'écran",
      "Nuevo fondo de pantalla",
      "Nuovo sfondo",
      "Novo papel de parede",
      "새로운 벽지"
    ],
    "编辑壁纸": [
      "Modifier le fond d'écran",
      "Editar fondo de pantalla",
      "Modifica sfondo",
      "Editar papel de parede",
      "배경 화면 편집"
    ],
    "删除壁纸": [
      "Supprimer le papier peint",
      "Eliminar fondo de pantalla",
      "Elimina sfondo",
      "Apagar papel de parede",
      "배경 화면 삭제"
    ],
    "返回壁纸": [
      "Retour aux fonds d'écran",
      "Volver a fondos de pantalla",
      "Torna a sfondi",
      "Voltar para papéis de parede",
      "배경 화면으로 돌아 가기"
    ],
    "外观": [
      "Apparence",
      "Apariencia",
      "Aspetto",
      "Aparência",
      "외관"
    ],
    "选择视频": [
      "Choisissez la vidéo",
      "Elegir video",
      "Scegli video",
      "Escolha o vídeo",
      "비디오 선택"
    ],
    "介绍": [
      "Descriptif",
      "Descripción",
      "Descrizione",
      "Descrição",
      "설명"
    ],
    "来源": [
      "Sources",
      "Fuente",
      "Fonte",
      "Fonte",
      "출처"
    ],
    "网页地址": [
      "Adresse web",
      "Dirección web",
      "Indirizzo web",
      "Endereço Web",
      "웹 주소"
    ],
    "预览": [
      "Aperçu",
      "Vista previa",
      "Anteprima",
      "Antevisão",
      "미리보기"
    ],
    "画面适配": [
      "Coupe",
      "Ajuste",
      "Adattare",
      "Fit",
      "적합"
    ],
    "填充": [
      "Couverture",
      "Cubierta",
      "Copertura",
      "Cobertura",
      "커버"
    ],
    "完整显示": [
      "Contenir",
      "Contener",
      "Contenere",
      "Conter",
      "포함"
    ],
    "拉伸": [
      "Étirer",
      "Estiramiento",
      "Tratto",
      "Estiramento",
      "스트레치"
    ],
    "高斯模糊": [
      "Flou gaussien",
      "Desenfoque gaussiano",
      "Sfocatura gaussiana",
      "Borrão gaussiano",
      "가우시안 블러"
    ],
    "亮度": [
      "Luminosité",
      "Brillo",
      "Luminosità",
      "Brilho",
      "밝기"
    ],
    "水平位置": [
      "Position horizontale",
      "Posición horizontal",
      "Posizione orizzontale",
      "Posição Horizontal",
      "수평 위치"
    ],
    "垂直位置": [
      "Position verticale",
      "Posición vertical",
      "Posizione verticale",
      "Posição Vertical",
      "수직 위치"
    ],
    "保存并使用": [
      "Enregistrer et appliquer",
      "Guardar y aplicar",
      "Salva e applica",
      "Guardar e aplicar",
      "저장 및 적용"
    ],
    "请输入 HTTPS 网页地址": [
      "Entrez une adresse Web HTTPS",
      "Ingrese una dirección web HTTPS",
      "Inserire un indirizzo web HTTPS",
      "Introduzir um endereço web HTTPS",
      "웹 주소 입력"
    ],
    "请先选择图片": [
      "Choisissez d'abord une image",
      "Elige una imagen primero",
      "Scegli prima un'immagine",
      "Escolha uma imagem primeiro",
      "먼저 이미지 선택"
    ],
    "请先选择视频": [
      "Choisissez d'abord une vidéo",
      "Elige un video primero",
      "Scegli prima un video",
      "Escolha um vídeo primeiro",
      "먼저 비디오 선택"
    ],
    "请输入名称": [
      "Entrez un nom",
      "Introduzca un nombre",
      "Inserisci un nome",
      "Introduza um nome",
      "이름 입력"
    ],
    "最多保存 24 张壁纸": [
      "Jusqu'à 24 fonds d'écran",
      "Hasta 24 fondos de pantalla",
      "Fino a 24 sfondi",
      "Até 24 papéis de parede",
      "최대 24 개의 월페이퍼"
    ],
    "壁纸无法读取，请重新选择文件": [
      "Impossible de lire le papier peint; choisissez un autre fichier",
      "No se puede leer el fondo de pantalla; elija otro archivo",
      "Impossibile leggere lo sfondo; scegliere un altro file",
      "Não é possível ler papel de parede; escolha outro arquivo",
      "배경 화면을 읽을 수 없습니다."
    ],
    "退出交互模式": [
      "Quitter le mode d'interaction",
      "Salir del modo de interacción",
      "Esci dalla modalità di interazione",
      "Sair do modo de interacção",
      "상호 작용 모드 종료"
    ],
    "上一级目录": [
      "Répertoire parent",
      "Directorio de padres",
      "Directory principale",
      "Directório pai",
      "부모 디렉토리"
    ],
    "刷新文件": [
      "Actualiser les fichiers",
      "Actualizar archivos",
      "Aggiorna file",
      "Actualizar ficheiros",
      "파일 새로 고침"
    ],
    "在资源管理器中打开": [
      "Ouvrir dans le gestionnaire de fichiers",
      "Abrir en el administrador de archivos",
      "Apri nel file manager",
      "Abrir no Gestor de ficheiros",
      "파일 관리자에서 열기"
    ],
    "在文件夹中显示": [
      "Afficher dans le dossier",
      "Mostrar en carpeta",
      "Mostra nella cartella",
      "Mostrar na pasta",
      "폴더에 표시"
    ],
    "使用默认程序打开": [
      "Ouvrir avec l'application par défaut",
      "Abrir con la aplicación predeterminada",
      "Apri con l'app predefinita",
      "Abrir com a aplicação predefinida",
      "기본 앱으로 열기"
    ],
    "导出文件": [
      "Exporter le fichier",
      "Archivo de exportación",
      "Esporta file",
      "Exportar ficheiro",
      "파일 내보내기"
    ],
    "导出文件夹": [
      "Dossier d'exportation",
      "Carpeta de exportación",
      "Cartella di esportazione",
      "Pasta de exportação",
      "폴더 내보내기"
    ],
    "已导出": [
      "Exporté",
      "Exportado",
      "Esportare",
      "Exportado",
      "수출"
    ],
    "空目录": [
      "Dossier vide",
      "Carpeta vacía",
      "Cartella vuota",
      "Pasta vazia",
      "빈 폴더"
    ],
    "文件较大，请使用默认程序打开": [
      "Fichier volumineux; ouvrir avec l'application par défaut",
      "Archivo grande; abrir con la aplicación predeterminada",
      "File di grandi dimensioni; apri con l'app predefinita",
      "Arquivo grande; aberto com o aplicativo padrão",
      "큰 파일;기본 앱으로 열기"
    ],
    "此格式请使用默认程序打开": [
      "Ouvrez ce format avec l'application par défaut",
      "Abra este formato con la aplicación predeterminada",
      "Apri questo formato con l'app predefinita",
      "Abra este formato com a aplicação predefinida",
      "기본 앱으로 이 형식을 엽니다"
    ],
    "文件不存在或已被删除": [
      "Fichier manquant ou supprimé",
      "Archivo faltante o eliminado",
      "File mancante o eliminato",
      "Ficheiro em falta ou eliminado",
      "파일 누락 또는 삭제"
    ],
    "预览已截取部分内容": [
      "L'aperçu est tronqué",
      "La vista previa está truncada",
      "L'anteprima è troncata",
      "A pré-visualização está truncada",
      "미리 보기가 잘립니다"
    ],
    "正在读取窗口…": [
      "Chargement des fenêtres…",
      "Cargando ventanas…",
      "Caricamento delle finestre…",
      "Carregando janelas…",
      "창 로드 중…"
    ],
    "正在读取窗口...": [
      "Chargement des fenêtres…",
      "Cargando ventanas…",
      "Caricamento delle finestre…",
      "Carregando janelas…",
      "창 로드 중…"
    ],
    "未找到可截图窗口": [
      "Aucune fenêtre capturable trouvée",
      "No se encontraron ventanas capturables",
      "Nessuna finestra capturable trovata",
      "Nenhuma janela capturável encontrada",
      "캡처 가능한 창을 찾을 수 없습니다"
    ],
    "打开 Aelunae": [
      "Ouvrir Aelunae",
      "Abrir Aelunae",
      "Apri Aelunae",
      "Open Aelunae",
      "오픈 Aelunae"
    ],
    "图片可写为": [
      "Les images peuvent utiliser",
      "Las imágenes pueden usar",
      "Le immagini possono utilizzare",
      "As imagens podem usar",
      "이미지는 다음을 사용할 수 있습니다"
    ],
    "，JavaScript 中可用": [
      "; en JavaScript, utilisez",
      "; en JavaScript, use",
      "; in JavaScript, usa",
      "; em JavaScript, use",
      ";자바스크립트에서는"
    ],
    "取得资源。状态在": [
      "pour accéder aux actifs. L'état est en",
      "para acceder a los activos. El estado está en",
      "per accedere alle risorse. Lo stato è in",
      "para aceder a activos. O estado está em",
      "자산에 액세스 할 수 있습니다. 주정부는"
    ],
    "项目已创建；未找到 VS Code，请安装或手动打开项目目录": [
      "Projet créé; Le code VS n'a pas été trouvé. Installez-le ou ouvrez le répertoire du projet manuellement.",
      "Proyecto creado; no se encontró VS Code. Instálelo o abra el directorio del proyecto manualmente.",
      "Progetto creato; Il codice VS non è stato trovato. Installarlo o aprire manualmente la directory del progetto.",
      "Projeto criado; o código VS não foi encontrado. Instale-o ou abra o diretório do projeto manualmente.",
      "프로젝트 생성;대 코드를 찾을 수 없습니다. 설치하거나 프로젝트 디렉터리를 수동으로 엽니다."
    ],
    "搜索": [
      "Chercher",
      "Buscar",
      "Ricerca",
      "Procurar",
      "검색"
    ],
    "推理强度配置": [
      "Niveaux de raisonnement",
      "Niveles de razonamiento",
      "Livelli di ragionamento",
      "Níveis de raciocínio",
      "추론 수준"
    ],
    "当前档位": [
      "Niveau actuel",
      "Nivel actual",
      "Livello attuale",
      "Nível actual",
      "현재 수준"
    ],
    "自动读取": [
      "Détection automatique",
      "Detección automática",
      "Rilevamento automatico",
      "Detecção automática",
      "자동 감지"
    ],
    "手动配置": [
      "Personnalisé",
      "Personalizado",
      "Personalizzato",
      "Personalizado",
      "사용자 정의"
    ],
    "不支持": [
      "Non Pris En Charge",
      "Sin soporte",
      "Supportato",
      "Não suportado",
      "지원되지 않는"
    ],
    "尚未读取模型能力，显示常见选项": [
      "Les capacités du modèle ne sont pas détectées; les niveaux communs sont affichés",
      "No se detectan las capacidades del modelo; se muestran los niveles comunes",
      "Le capacità del modello non vengono rilevate; vengono mostrati i livelli comuni",
      "As capacidades do modelo não são detectadas; os níveis comuns são mostrados",
      "모델 기능이 감지되지 않고 공통 수준이 표시됩니다"
    ],
    "已读取模型推理选项": [
      "Niveaux de raisonnement du modèle détectés",
      "Niveles de razonamiento del modelo detectados",
      "Livelli di ragionamento del modello rilevati",
      "Níveis de raciocínio do modelo detectados",
      "모델 추론 수준 감지"
    ],
    "模型未提供推理强度": [
      "Le modèle ne rapporte aucun niveau de raisonnement",
      "El modelo no reporta niveles de razonamiento",
      "Il modello non riporta livelli di ragionamento",
      "O modelo não apresenta níveis de raciocínio",
      "이 모델은 추론 수준을 보고하지 않습니다"
    ],
    "显示名称": [
      "Nom d'affichage",
      "Nombre para mostrar",
      "Nome visualizzato",
      "Nome a apresentar",
      "표시 이름"
    ],
    "API 值": [
      "Valeur de l'API",
      "Valor de la API",
      "Valore API",
      "Valor da API",
      "값"
    ],
    "添加推理选项": [
      "Ajouter un niveau de raisonnement",
      "Añadir nivel de razonamiento",
      "Aggiungi livello di ragionamento",
      "Adicionar nível de raciocínio",
      "추론 수준 추가"
    ],
    "删除推理选项": [
      "Supprimer le niveau de raisonnement",
      "Eliminar el nivel de razonamiento",
      "Rimuovi il livello di ragionamento",
      "Remover o nível de raciocínio",
      "추론 수준 제거"
    ],
    "推理选项需填写名称和唯一的 API 值": [
      "Chaque niveau de raisonnement a besoin d'un nom et d'une valeur API unique",
      "Cada nivel de razonamiento necesita un nombre y un valor API único",
      "Ogni livello di ragionamento richiede un nome e un valore API univoco",
      "Cada nível de raciocínio precisa de um nome e de um valor de API único",
      "각 추론 수준에는 이름과 고유 한 값이 필요합니다"
    ],
    "搜索模型…": [
      "Chercher…",
      "Buscar…",
      "Ricerca…",
      "Procurar…",
      "검색…"
    ],
    "搜索扩展": [
      "Extensions de recherche",
      "Extensiones de búsqueda",
      "Estensioni di ricerca",
      "Procurar extensões",
      "검색 확장"
    ],
    "搜索名称或来源": [
      "Rechercher le nom ou la source",
      "Nombre de búsqueda o fuente",
      "Nome o fonte di ricerca",
      "Pesquisar nome ou fonte",
      "검색 이름 또는 출처"
    ],
    "选择选项": [
      "Sélectionnez l'option",
      "Seleccione opción",
      "Seleziona l'opzione",
      "Selecione a opção",
      "옵션 선택"
    ],
    "打开 MonthShare 设置": [
      "Ouvrir les paramètres MonthShare",
      "Abrir los ajustes de MonthShare",
      "Apri le impostazioni di MonthShare",
      "Abrir as definições de MonthShare",
      "MonthShare 설정 열기"
    ],
    "记忆范围": [
      "Portée de la mémoire",
      "Alcance de la memoria",
      "Ambito di memoria",
      "Espaço da memória",
      "메모리 범위"
    ],
    "记忆内容": [
      "Contenu de la mémoire",
      "Contenido de la memoria",
      "Contenuto di memoria",
      "Conteúdo da memória",
      "메모리 내용"
    ],
    "例如 D:\\Models\\model.gguf": [
      "par ex. D:\\Models\\model.GFUE",
      "p.ej. D:\\Models\\model.gguf",
      "ad es. D:\\Models\\model.gguf",
      "p. ex. D:\\Models\\model.gguf",
      "예를 들어 D:\\Models\\model.2015 년"
    ],
    "检测到的模型": [
      "Modèles détectés",
      "Modelos detectados",
      "Modelli rilevati",
      "Modelos detectados",
      "감지된 모델"
    ],
    "返回插件列表": [
      "Retour aux plugins",
      "Volver a plugins",
      "Torna a plugin",
      "Voltar para plugins",
      "플러그인으로 돌아 가기"
    ],
    "拖动或右键打开菜单": [
      "Faites glisser ou faites un clic droit pour le menu",
      "Arrastre o haga clic con el botón derecho para menú",
      "Trascinare o fare clic destro per menu",
      "Arraste ou clique com o botão direito para menu",
      "드래그 또는 마우스 오른쪽 버튼으로 클릭 메뉴"
    ],
    "窗口截图 · 已就绪": [
      "Capture de fenêtre * Prêt",
      "Captura de ventanas * Lista",
      "Cattura finestra * Pronto",
      "Captura de janela * Pronto",
      "창 캡처*준비"
    ],
    "待适配": [
      "Adaptateur nécessaire",
      "Adaptador necesario",
      "Adattatore necessario",
      "Adaptador necessário",
      "어댑터 필요"
    ],
    "自定义 HTTP JSON": [
      "JSON HTTP personnalisé",
      "JSON HTTP personalizado",
      "JSON HTTP personalizzato",
      "JSON HTTP personalizado",
      "사용자 정의"
    ],
    "本地 OpenAI 兼容服务": [
      "Service local compatible avec OpenAI",
      "Servicio local compatible con OpenAI",
      "Servizio locale compatibile con OpenAI",
      "Serviço Local compatível com OpenAI",
      "로컬 오픈 호환 서비스"
    ],
    "Chat Completions 音频": [
      "Achèvement du chat audio",
      "Audio de Finalización de chat",
      "Completamento chat audio",
      "Bate-papo conclusões áudio",
      "채팅 완료 오디오"
    ],
    "OpenAI 兼容": [
      "Compatible avec OpenAI",
      "Compatible con OpenAI",
      "Compatibile con OpenAI",
      "Compatível com OpenAI",
      "오픈아이 호환"
    ],
    "未启动 · 桌面": [
      "Ne fonctionne pas * Bureau",
      "No se está ejecutando * Escritorio",
      "Non in esecuzione · Desktop",
      "Não está em execução * Desktop",
      "실행 안 함·데스크톱"
    ],
    "Win32 图标启动": [
      "Lancement via l'icône Win32",
      "Lanzamiento a través del icono Win32",
      "Avvia tramite l'icona Win32",
      "Lançamento através do ícone Win32",
      "아이콘을 통해 실행"
    ],
    "重新识别窗口": [
      "Retrouver Windows",
      "Buscar ventanas de nuevo",
      "Trova di nuovo Windows",
      "Encontre janelas novamente",
      "다시 윈도우 찾기"
    ],
    "UIA 无目标": [
      "Cible absente dans l'UIA",
      "Objetivo ausente en la UIA",
      "Obiettivo assente in UIA",
      "Alvo ausente na UIA",
      "대상 결석"
    ],
    "移动 / 操作": [
      "Bouger / Agir",
      "Moverse / Actuar",
      "Spostare / Agire",
      "Mover / Act",
      "이동/행동"
    ],
    "图像复核": [
      "Vérifier l'image",
      "Verificar imagen",
      "Verifica immagine",
      "Verificar imagem",
      "이미지 확인"
    ],
    "待命": [
      "Inactif",
      "Inactivo",
      "Inattivo",
      "Inactivo",
      "유휴"
    ],
    "10 ms / 字符": [
      "10 ms / caractère",
      "10 ms / carácter",
      "10 ms / carattere",
      "10 ms / carácter",
      "10 밀리/문자"
    ],
    "拖动 / 长按": [
      "Glisser / Maintenir",
      "Arrastrar / Mantener",
      "Trascina / Tieni premuto",
      "Arrastar / Segurar",
      "드래그/홀드"
    ],
    "查看桌面图标": [
      "Lecture des icônes du bureau",
      "Lectura de iconos de escritorio",
      "Lettura delle icone del desktop",
      "Leitura de ícones da área de trabalho",
      "바탕 화면 아이콘 읽기"
    ],
    "查看截图": [
      "Lecture d'une capture d'écran",
      "Lectura de una captura de pantalla",
      "Lettura di uno screenshot",
      "Lendo uma captura de tela",
      "스크린 샷 읽기"
    ],
    "读取 UIA 树": [
      "Lecture de l'arbre de l'UIA",
      "Leyendo el árbol de la UIA",
      "Leggere l'albero UIA",
      "Lendo A árvore UIA",
      "우이아 나무 읽기"
    ],
    "读取 Win32 控件": [
      "Lecture des contrôles Win32",
      "Lectura de controles Win32",
      "Lettura dei controlli Win32",
      "Leitura dos controlos Win32",
      "컨트롤 읽기"
    ],
    "等待截图复核": [
      "Vérification par capture d'écran",
      "Verificación por captura de pantalla",
      "Verifica tramite screenshot",
      "Verificação por screenshot",
      "스크린샷으로 확인"
    ],
    "音频播放失败": [
      "Échec de la lecture audio",
      "Error en la reproducción de audio",
      "Riproduzione audio non riuscita",
      "Falha na reprodução de áudio",
      "오디오 재생 실패"
    ],
    "请填写模型名称": [
      "Entrez un nom de modèle",
      "Ingrese un nombre de modelo",
      "Immettere il nome di un modello",
      "Introduzir um nome de modelo",
      "모델 이름 입력"
    ],
    "请填写模型 ID": [
      "Entrez un identifiant de modèle",
      "Ingrese un ID de modelo",
      "Immettere un ID modello",
      "Insira um ID do modelo",
      "모델 아이디 입력"
    ],
    "请填写有效响应字段": [
      "Entrez un champ de réponse valide",
      "Ingrese un campo de respuesta válido",
      "Immettere un campo di risposta valido",
      "Insira um campo de resposta válido",
      "유효한 응답 필드를 입력합니다"
    ],
    "启动参数必须为 JSON 字符串数组": [
      "Les arguments doivent être un tableau JSON de chaînes",
      "Los argumentos deben ser una matriz JSON de cadenas",
      "Gli argomenti devono essere una matrice JSON di stringhe",
      "Os argumentos devem ser uma matriz JSON de strings",
      "인수는 문자열 배열이어야 합니다"
    ],
    "请求路径必须为相对接口路径": [
      "Le chemin de la requête doit être relatif",
      "La ruta de la solicitud debe ser relativa",
      "Il percorso della richiesta deve essere relativo",
      "O caminho da solicitação deve ser relativo",
      "요청 경로는 상대적이어야 합니다"
    ],
    "请求模板必须为 JSON 对象且小于 20 KB": [
      "Le modèle de demande doit être un objet JSON de moins de 20 Ko",
      "La plantilla de solicitud debe ser un objeto JSON de menos de 20 KB",
      "Il modello di richiesta deve essere un oggetto JSON inferiore a 20 KB",
      "O modelo de solicitação deve ser um objeto JSON com menos de 20 KB",
      "요청 템플릿은 20 킬로바이트 미만의 개체 여야합니다"
    ],
    "本地服务地址必须为 localhost 或回环 IP": [
      "Le service local doit utiliser localhost ou une adresse IP de bouclage",
      "El servicio local debe usar localhost o una IP de bucle invertido",
      "Il servizio locale deve utilizzare localhost o un IP di loopback",
      "O serviço Local deve usar localhost ou um IP de loopback",
      "로컬 서비스는 로컬 호스트 또는 루프백을 사용해야 합니다."
    ],
    "请先指定可用的记忆压缩模型": [
      "Sélectionnez d'abord un modèle de compression de mémoire",
      "Seleccione primero un modelo de compresión de memoria",
      "Selezionare prima un modello di compressione della memoria",
      "Selecione primeiro um modelo de compressão de memória",
      "먼저 메모리 압축 모델 선택"
    ],
    "压缩未缩短记忆，已保留原文": [
      "La compression n'a pas raccourci la mémoire; original conservé",
      "La compresión no acortó la memoria; original retenido",
      "La compressione non ha accorciato la memoria; originale mantenuto",
      "A compressão não encurtou a memória; original retido",
      "압축 메모리를 단축하지 않았다;원래 유지"
    ],
    "记忆为空": [
      "La mémoire est vide",
      "La memoria está vacía",
      "La memoria è vuota",
      "A memória está vazia",
      "메모리가 비어 있음"
    ],
    "正在测试…": [
      "Essais…",
      "Pruebas…",
      "Test…",
      "Ensaio…",
      "테스트…"
    ],
    "试听已开始": [
      "Aperçu démarré",
      "Vista previa iniciada",
      "Anteprima iniziata",
      "Pré-visualização iniciada",
      "미리보기 시작"
    ],
    "已应用": [
      "Appliqué",
      "Aplicado",
      "Applicare",
      "Aplicado",
      "적용되는"
    ],
    "项目已保存": [
      "Projet enregistré",
      "Proyecto guardado",
      "Progetto salvato",
      "Projecto guardado",
      "프로젝트 저장"
    ],
    "删除资源": [
      "Supprimer l'actif",
      "Eliminar activo",
      "Elimina asset",
      "Eliminar activo",
      "자산 삭제"
    ],
    "预览状态": [
      "État de prévisualisation",
      "Estado de vista previa",
      "Stato anteprima",
      "Estado de pré-visualização",
      "미리보기 상태"
    ],
    "关闭文档": [
      "Fermer la documentation",
      "Cerrar documentación",
      "Chiudi documentazione",
      "Fechar documentação",
      "문서 닫기"
    ],
    "本地 · Ollama": [
      "Local * Oama",
      "Local * Ollama",
      "Locale * Oama",
      "Local * Ollama",
      "지역*올라마"
    ],
    "本地 · 模型文件": [
      "Fichier de modèle local · ",
      "Archivo de modelo local · ",
      "File modello locale · ",
      "Ficheiro de Modelo Local * ",
      "로컬*모델 파일"
    ],
    "本地启动命令": [
      "Commande de lancement local",
      "Comando de lanzamiento local",
      "Comando di avvio locale",
      "Comando de lançamento Local",
      "로컬 실행 명령"
    ],
    "本地服务可留空": [
      "Facultatif pour les services locaux",
      "Opcional para servicios locales",
      "Facoltativo per i servizi locali",
      "Facultativo para serviços locais",
      "지역 서비스에 대한 선택 사항"
    ],
    "尚未检测模型": [
      "Modèles non encore détectés",
      "Modelos aún no detectados",
      "Modelli non ancora rilevati",
      "Modelos ainda não detectados",
      "아직 감지되지 않은 모델"
    ],
    "暂无检测结果": [
      "Aucun résultat de détection",
      "Sin resultados de detección",
      "Nessun risultato di rilevamento",
      "Sem resultados de detecção",
      "탐지 결과 없음"
    ],
    "低": [
      "Faible",
      "Bajo",
      "Basso",
      "Baixo",
      "낮은"
    ],
    "中": [
      "Moyen",
      "Medio",
      "Medio",
      "Médio",
      "중간"
    ],
    "高": [
      "Élevé",
      "Alto",
      "Alto",
      "Alta",
      "높은"
    ],
    "较少推理": [
      "Moins de raisonnement",
      "Menos razonamiento",
      "Meno ragionamento",
      "Menos raciocínio",
      "덜 추론"
    ],
    "均衡推理": [
      "Raisonnement équilibré",
      "Razonamiento equilibrado",
      "Ragionamento equilibrato",
      "Raciocínio equilibrado",
      "균형 잡힌 추론"
    ],
    "深入推理": [
      "Raisonnement plus profond",
      "Razonamiento más profundo",
      "Ragionamento più profondo",
      "Raciocínio mais profundo",
      "더 깊은 추론"
    ],
    "暂无模型": [
      "Pas de modèles",
      "Sin modelos",
      "Nessun modello",
      "Sem modelos",
      "모델 없음"
    ],
    "当前模型": [
      "Modèle actuel",
      "Modelo actual",
      "Modello attuale",
      "Modelo actual",
      "현재 모델"
    ],
    "设为当前": [
      "Utilisez ce modèle",
      "Utilice este modelo",
      "Usa questo modello",
      "Utilizar este modelo",
      "이 모델 사용"
    ],
    "删除模型": [
      "Supprimer le modèle",
      "Eliminar modelo",
      "Elimina modello",
      "Apagar modelo",
      "모델 삭제"
    ],
    "可选": [
      "Facultatif",
      "Opcional",
      "Opzionale",
      "Facultativo",
      "선택 사항"
    ],
    "已加密保存，留空保持": [
      "Crypté; laisser vide pour conserver",
      "Cifrado; deje en blanco para conservar",
      "Criptato; lasciare vuoto per mantenere",
      "Criptografado; deixe em branco para manter",
      "암호화;유지 빈 둡니다"
    ],
    "清除已保存的 Key": [
      "Effacer la clé enregistrée",
      "Borrar clave guardada",
      "Cancella chiave salvata",
      "Limpar chave guardada",
      "저장된 키 지우기"
    ],
    "模型文件 / 目录": [
      "Fichier / répertoire du modèle",
      "Archivo / directorio del modelo",
      "File modello / directory",
      "Ficheiro / directório do modelo",
      "모델 파일/디렉토리"
    ],
    "运行适配": [
      "Adaptateur d'exécution",
      "Adaptador de tiempo de ejecución",
      "Adattatore runtime",
      "Adaptador de tempo de execução",
      "런타임 어댑터"
    ],
    "自定义程序": [
      "Exécutable personnalisé",
      "Ejecutable personalizado",
      "Eseguibile personalizzato",
      "Executável personalizado",
      "사용자 지정 실행 파일"
    ],
    "启动参数（JSON 数组）": [
      "Arguments (tableau JSON)",
      "Argumentos (matriz JSON)",
      "Argomenti (matrice JSON)",
      "Argumentos (matriz JSON)",
      "인수(제이슨어레이)"
    ],
    "工作目录（可选）": [
      "Répertoire de travail (facultatif)",
      "Directorio de trabajo (opcional)",
      "Directory di lavoro (opzionale)",
      "Directório de trabalho (opcional)",
      "작업 디렉토리(선택 사항)"
    ],
    "标准输出 JSON · text 字段": [
      "Champ de texte JSON stdout · ",
      "Campo de texto JSON stdout · ",
      "JSON stdout * campo di testo",
      "JSON stdout * campo de texto",
      "텍스트 필드"
    ],
    "标准输出纯文本": [
      "Sortie standard en texte brut",
      "Salida estándar de texto sin formato",
      "Stdout di testo normale",
      "Texto simples stdout",
      "일반 텍스트 표준 출력"
    ],
    "请求路径": [
      "Chemin de la demande",
      "Ruta de solicitud",
      "Percorso richiesta",
      "Caminho do pedido",
      "요청 경로"
    ],
    "请求 JSON": [
      "Demande JSON",
      "Solicitar JSON",
      "Richiesta JSON",
      "Pedido JSON",
      "요청"
    ],
    "响应类型": [
      "Type de réponse",
      "Tipo de respuesta",
      "Tipo di risposta",
      "Tipo de resposta",
      "응답 유형"
    ],
    "音频 Base64 字段": [
      "Champ audio Base64",
      "Campo de audio Base64",
      "Campo audio Base64",
      "Campo Audio Base64",
      "오디오 베이스 64 필드"
    ],
    "语言（可选）": [
      "Langue (facultatif)",
      "Idioma (opcional)",
      "Lingua (opzionale)",
      "Língua (opcional)",
      "(선택)언어"
    ],
    "保存模型": [
      "Enregistrer le modèle",
      "Guardar modelo",
      "Salva modello",
      "Salvar modelo",
      "모델 저장"
    ],
    "试听": [
      "Aperçu de la voix",
      "Vista previa de voz",
      "Anteprima voce",
      "Voz de pré-visualização",
      "음성 미리보기"
    ],
    "选择文件": [
      "Choisissez un fichier",
      "Elegir archivo",
      "Scegli file",
      "Escolher ficheiro",
      "파일 선택"
    ],
    "选择模型目录": [
      "Choisissez le répertoire du modèle",
      "Elegir directorio de modelos",
      "Scegli la directory del modello",
      "Escolha o diretório do modelo",
      "모델 디렉토리 선택"
    ],
    "自定义 HTTP": [
      "HTTP personnalisé",
      "HTTP personalizado",
      "HTTP personalizzato",
      "HTTP personalizado",
      "사용자 정의"
    ],
    "应用窗口": [
      "Fenêtres d'application",
      "Ventanas de aplicaciones",
      "Finestre app",
      "Janelas da aplicação",
      "앱 윈도우"
    ],
    "置于前台": [
      "Fenêtre de mise au point",
      "Ventana de enfoque",
      "Finestra di messa a fuoco",
      "Janela de focagem",
      "초점 창"
    ],
    "截图确认": [
      "Confirmer la capture d'écran",
      "Confirmar captura de pantalla",
      "Conferma screenshot",
      "Confirmar imagem",
      "스크린 샷 확인"
    ],
    "UIA 树": [
      "Arbre de l'AIU",
      "Árbol de UIA",
      "Albero UIA",
      "Árvore UIA",
      "우이아 나무"
    ],
    "真实操作": [
      "Entrée du pointeur",
      "Entrada de puntero",
      "Ingresso puntatore",
      "Entrada do ponteiro",
      "포인터 입력"
    ],
    "截图复核": [
      "Vérifier la capture d'écran",
      "Verificar captura de pantalla",
      "Verifica screenshot",
      "Verificar imagem",
      "스크린 샷 확인"
    ],
    "Win32 控件": [
      "Contrôles Win32",
      "Controles Win32",
      "Controlli Win32",
      "Controlos Win32",
      "윈 32 컨트롤"
    ],
    "图像定位": [
      "Ciblage d'images",
      "Segmentación de imágenes",
      "Targeting immagine",
      "Segmentação de imagem",
      "이미지 타겟팅"
    ],
    "贝塞尔移动": [
      "Mouvement de Bézier",
      "Movimiento Bézier",
      "Bezier motion",
      "Bezier motion",
      "베지어 모션"
    ],
    "英文输入优先": [
      "Entrée en anglais en premier",
      "Entrada en inglés primero",
      "Inglese input first",
      "Inglês input first",
      "먼저 영어 입력"
    ],
    "停止操控": [
      "Contrôle d'arrêt",
      "Control de parada",
      "Controllo di arresto",
      "Controlo de paragem",
      "정지 제어"
    ],
    "宽度": [
      "Largeur",
      "Ancho",
      "Larghezza",
      "Largura",
      "폭"
    ],
    "高度": [
      "Hauteur",
      "Altura",
      "Altezza",
      "Altura",
      "높이"
    ],
    "交互模式": [
      "Mode interactif",
      "Modo interactivo",
      "Modalità interattiva",
      "Modo interactivo",
      "대화 형 모드"
    ],
    "拖动模式": [
      "Mode glisser",
      "Modo de arrastre",
      "Modalità di trascinamento",
      "Modo arrastar",
      "드래그 모드"
    ],
    "长时记忆 · 全局": [
      "À long terme * Mondial",
      "A largo plazo · Global",
      "A lungo termine · Globale",
      "Longo prazo * Global",
      "장기*글로벌"
    ],
    "短时记忆 · 角色跨会话": [
      "À court terme · Entre les sessions",
      "A corto plazo · En todas las sesiones",
      "A breve termine * In tutte le sessioni",
      "Curto prazo · entre sessões",
      "단기*세션 간"
    ],
    "感觉记忆 · 当前会话": [
      "Session * Tâche en cours",
      "Sesión * Tarea actual",
      "Sessione * Attività corrente",
      "Sessão * tarefa actual",
      "세션*현재 작업"
    ],
    "永久记忆 · 角色提示词": [
      "Invite de caractères permanente · ",
      "Permanente * Aviso de carácter",
      "Permanente * Carattere prompt",
      "Permanente * prompt de caracteres",
      "영구*문자 프롬프트"
    ],
    "附属 LLM（可选）": [
      "LLM auxiliaire (facultatif)",
      "LLM auxiliar (opcional)",
      "LLM ausiliario (facoltativo)",
      "LLM auxiliar (facultativo)",
      "(선택)"
    ],
    "附属或主页模型": [
      "Modèle auxiliaire ou principal",
      "Modelo auxiliar o principal",
      "Modello ausiliario o principale",
      "Modelo auxiliar ou principal",
      "보조 또는 주요 모델"
    ],
    "暂无归档会话": [
      "Aucune conversation archivée",
      "Sin conversaciones archivadas",
      "Nessuna conversazione archiviata",
      "Sem conversas arquivadas",
      "보관된 대화 없음"
    ],
    "本地与云端模型工作台": [
      "Atelier de modèle local et cloud",
      "Banco de trabajo de modelos locales y en la nube",
      "Workbench modello locale e cloud",
      "Ambiente de trabalho do Modelo local e de nuvem",
      "로컬 및 클라우드 모델 워크벤치"
    ],
    "上传头像": [
      "Télécharger un avatar",
      "Subir avatar",
      "Carica avatar",
      "Carregar avatar",
      "아바타 업로드"
    ],
    "移除头像": [
      "Supprimer l'avatar",
      "Eliminar avatar",
      "Rimuovi avatar",
      "Remover avatar",
      "아바타 제거"
    ],
    "裁剪头像": [
      "Recadrer l'avatar",
      "Recortar avatar",
      "Ritaglia avatar",
      "Cortar avatar",
      "자르기 아바타"
    ],
    "使用头像": [
      "Utiliser un avatar",
      "Usar avatar",
      "Usa avatar",
      "Usar avatar",
      "아바타 사용"
    ],
    "旋转": [
      "Tourner",
      "Rotar",
      "Ruotare",
      "Rodar",
      "회전"
    ],
    "重置": [
      "Réinitialiser",
      "Restablecer",
      "Reset",
      "Repor",
      "재설정"
    ],
    "缩放": [
      "Zoom Avant",
      "Hacer Zoom",
      "Zoom",
      "Zoom",
      "확대/축소"
    ],
    "请选择 PNG、JPEG 或 WebP 图片": [
      "Choisissez une image PNG, JPEG ou WebP",
      "Elija una imagen PNG, JPEG o WebP",
      "Scegli un'immagine PNG, JPEG o WebP",
      "Escolha uma imagem PNG, JPEG ou WebP",
      "이미지 선택"
    ],
    "图片不能超过 10 MB": [
      "L'image doit faire moins de 10 Mo",
      "La imagen debe tener menos de 10 MB",
      "L'immagine deve essere inferiore a 10 MB",
      "A imagem deve ter menos de 10 MB",
      "이미지는 10 메가바이트 미만이어야합니다"
    ],
    "无法读取图片": [
      "Impossible de lire l'image",
      "No se pudo leer la imagen",
      "Impossibile leggere l'immagine",
      "Não foi possível ler a imagem",
      "이미지를 읽을 수 없습니다"
    ],
    "图片尺寸过大": [
      "Les dimensions de l'image sont trop grandes",
      "Las dimensiones de la imagen son demasiado grandes",
      "Le dimensioni dell'immagine sono troppo grandi",
      "As dimensões da imagem são demasiado grandes",
      "이미지 크기가 너무 큽니다."
    ],
    "头像文件过大": [
      "Le fichier Avatar est trop volumineux",
      "El archivo de avatar es demasiado grande",
      "Il file Avatar è troppo grande",
      "O ficheiro Avatar é demasiado grande",
      "아바타 파일이 너무 큽니다."
    ],
    "逐项确认": [
      "Demandez à chaque fois",
      "Pregunte cada vez",
      "Chiedi ogni volta",
      "Pergunte a cada vez",
      "매번 물어봐"
    ],
    "只读命令": [
      "Commandes en lecture seule",
      "Comandos de solo lectura",
      "Comandi di sola lettura",
      "Comandos somente leitura",
      "읽기 전용 명령"
    ],
    "电脑操作": [
      "Contrôle informatique",
      "Control de computadora",
      "Controllo del computer",
      "Controlo por computador",
      "컴퓨터 제어"
    ],
    "自动执行": [
      "Approbation automatique",
      "Aprobación automática",
      "Auto-approva",
      "Aprovação automática",
      "자동 승인"
    ],
    "工具执行前逐项询问": [
      "Demandez avant chaque utilisation de l'outil",
      "Pregunte antes de ejecutar cada herramienta",
      "Chiedi prima che ogni strumento venga eseguito",
      "Pergunte antes de cada ferramenta ser executada",
      "각 도구가 실행되기 전에 문의하십시오"
    ],
    "常用只读命令免确认，其他操作仍询问": [
      "Autoriser les commandes courantes en lecture seule; demander d'autres actions",
      "Permitir comandos comunes de solo lectura; solicitar otras acciones",
      "Consenti comandi di sola lettura comuni; chiedi altre azioni",
      "Permitir comandos comuns só de leitura; pedir outras acções",
      "일반적인 읽기 전용 명령 허용;다른 작업 요청"
    ],
    "电脑操控免确认，其他工具仍询问": [
      "Autoriser le contrôle par ordinateur; demander d'autres outils",
      "Permitir el control de la computadora; solicite otras herramientas",
      "Consenti il controllo del computer; chiedi altri strumenti",
      "Permitir o controlo por computador; pedir Outras ferramentas",
      "컴퓨터 제어 허용;다른 도구 요청"
    ],
    "工具调用无需逐项确认": [
      "Exécuter des outils sans confirmation individuelle",
      "Ejecute herramientas sin confirmación individual",
      "Eseguire strumenti senza conferma individuale",
      "Executar ferramentas sem confirmação individual",
      "개별 확인 없이 도구 실행"
    ],
    "每次执行都询问": [
      "Demandez avant chaque opération",
      "Pregunte antes de cada operación",
      "Chiedi prima di ogni operazione",
      "Pergunte antes de cada operação",
      "모든 작업 전에 물어보십시오"
    ],
    "CMD 自动审批，危险命令需确认": [
      "Approuver automatiquement les commandes en lecture seule",
      "Aprobar automáticamente comandos de solo lectura",
      "Comandi di sola lettura autoapprovati",
      "Aprovação automática de comandos somente leitura",
      "읽기 전용 명령 자동 승인"
    ],
    "MonthShare 自动审批": [
      "Approuver MonthShare automatiquement",
      "Aprobar MonthShare automáticamente",
      "Approva automaticamente MonthShare",
      "Aprovar MonthShare automaticamente",
      "MonthShare 자동 승인"
    ],
    "完全审批，交给 AI 自动执行": [
      "Autoriser tous les outils configurés",
      "Permitir todas las herramientas configuradas",
      "Consenti tutti gli strumenti configurati",
      "Permitir todas as ferramentas configuradas",
      "구성된 모든 도구 허용"
    ],
    "设置": [
      "Paramètres",
      "Ajustes",
      "Impostazioni",
      "Definições",
      "설정"
    ],
    "程序设置": [
      "Demande",
      "Aplicación",
      "Applicazione",
      "Aplicação",
      "응용 프로그램"
    ],
    "插件与 Skills": [
      "Extensions",
      "Extensiones",
      "Estensione",
      "Extensões",
      "확장"
    ],
    "模型管理": [
      "Modèles",
      "Modelos",
      "Modello",
      "Modelos",
      "모델"
    ],
    "模型指定": [
      "Affectations de modèles",
      "Asignaciones de modelos",
      "Assegnazioni del modello",
      "Atribuições de modelos",
      "모델 할당"
    ],
    "角色设定": [
      "Caractère",
      "Carácter",
      "Carattere",
      "Personagem",
      "캐릭터"
    ],
    "归档会话": [
      "Archives",
      "Archivo",
      "Archivio",
      "Arquivo",
      "자료실"
    ],
    "版本": [
      "Version",
      "Versión",
      "Versione",
      "Versão",
      "버전"
    ],
    "会话记录": [
      "Conversations",
      "Conversaciones",
      "Conversazione",
      "Conversações",
      "대화"
    ],
    "新建会话": [
      "Nouvelle conversation",
      "Nueva conversación",
      "Nuova conversazione",
      "Nova conversa",
      "새로운 대화"
    ],
    "最近会话": [
      "Conversations récentes",
      "Conversaciones recientes",
      "Conversazioni recenti",
      "Conversas recentes",
      "최근 대화"
    ],
    "语言": [
      "Langue",
      "Idioma",
      "Lingua",
      "Língua",
      "언어"
    ],
    "背景": [
      "Contexte",
      "Antecedentes",
      "Sfondo",
      "Antecedentes",
      "배경"
    ],
    "背景与模式": [
      "Apparence",
      "Apariencia",
      "Aspetto",
      "Aparência",
      "외관"
    ],
    "主题颜色": [
      "Couleur d'accent",
      "Color de acento",
      "Colore accento",
      "Cor de destaque",
      "악센트 색상"
    ],
    "深色": [
      "Sombre",
      "Oscuro",
      "Scuro",
      "Escuro",
      "어두운"
    ],
    "浅色": [
      "Lumière",
      "Luz",
      "Luce",
      "Luz",
      "빛"
    ],
    "最小化": [
      "Minimiser",
      "Minimizar",
      "Minimizzare",
      "Minimizar",
      "최소화"
    ],
    "最大化": [
      "Maximiser",
      "Maximizar",
      "Massimizzare",
      "Maximize",
      "최대화"
    ],
    "关闭": [
      "Éteint",
      "Apagado",
      "Fuori",
      "Off",
      "꺼짐"
    ],
    "关闭设置": [
      "Fermer les paramètres",
      "Cerrar configuración",
      "Chiudi impostazioni",
      "Fechar definições",
      "설정 닫기"
    ],
    "输入消息…": [
      "Votre Message…",
      "Mensaje…",
      "Messaggio…",
      "Mensagem…",
      "메시지…"
    ],
    "消息": [
      "Votre Message",
      "Mensaje",
      "Messaggio",
      "Mensagem",
      "메시지"
    ],
    "发送": [
      "Envoyer",
      "Enviar",
      "Inviare",
      "Enviar",
      "보내기"
    ],
    "停止生成": [
      "Arrêter la génération",
      "Detener la generación",
      "Fermare la generazione",
      "Parar geração",
      "생성 중지"
    ],
    "上传文件": [
      "Joindre des fichiers",
      "Adjuntar archivos",
      "Allega file",
      "Anexar ficheiros",
      "파일 첨부"
    ],
    "选择项目文件夹": [
      "Choisissez le dossier du projet",
      "Elija la carpeta del proyecto",
      "Scegli cartella progetto",
      "Escolha a pasta do projeto",
      "프로젝트 폴더 선택"
    ],
    "运行日志": [
      "Journal d'activité",
      "Registro de actividad",
      "Registro attività",
      "Registo de actividades",
      "활동 로그"
    ],
    "执行进度": [
      "Progrès",
      "Progreso",
      "Progresso",
      "Progresso",
      "진행"
    ],
    "等待请求": [
      "En attente d'une demande",
      "Esperando una solicitud",
      "In attesa di una richiesta",
      "À espera de um pedido",
      "요청 대기 중"
    ],
    "雾球动画": [
      "Animation d'orbe",
      "Animación de orbes",
      "Animazione Orb",
      "Animação Orb",
      "오브 애니메이션"
    ],
    "雾球响应强度": [
      "Réponse de l'orbe",
      "Respuesta del orbe",
      "Orb risposta",
      "Resposta Orb",
      "오브 응답"
    ],
    "会话自动保存": [
      "Sauvegarde Automatique",
      "Guardado automático",
      "Salvataggio automatico",
      "Gravação automática",
      "자동 저장"
    ],
    "已开启": [
      "Activé",
      "Habilitado",
      "Abilitato",
      "Activado",
      "사용"
    ],
    "实验性": [
      "Expérimental",
      "Experimental",
      "Sperimentale",
      "Experimental",
      "실험적"
    ],
    "开机启动": [
      "Lancement à la connexion",
      "Lanzamiento al iniciar sesión",
      "Lancio al login",
      "Iniciar no início de sessão",
      "로그인 시 시작"
    ],
    "正常启动": [
      "Fenêtre normale",
      "Ventana normal",
      "Finestra normale",
      "Janela Normal",
      "일반 창"
    ],
    "最小化启动": [
      "Minimisé",
      "Minimizado",
      "Minimizzare",
      "Minimizado",
      "최소화"
    ],
    "显示文本输入框": [
      "Compositeur de spectacle",
      "Mostrar compositor",
      "Mostra compositore",
      "Mostrar compositor",
      "작곡가 표시"
    ],
    "显示音浪条": [
      "Afficher la forme d'onde",
      "Mostrar forma de onda",
      "Mostra forma d'onda",
      "Mostrar a forma de onda",
      "파형 표시"
    ],
    "角色名称": [
      "Nom du personnage",
      "Nombre del personaje",
      "Nome carattere",
      "Nome do personagem",
      "문자 이름"
    ],
    "角色提示词": [
      "Invite de caractères",
      "Aviso de carácter",
      "Prompt carattere",
      "Alerta de caracteres",
      "문자 프롬프트"
    ],
    "风格": [
      "Style",
      "Estilo",
      "Stile",
      "Estilo",
      "스타일"
    ],
    "性格": [
      "Personnalité",
      "Personalidad",
      "Personalit",
      "Personalidade",
      "성격"
    ],
    "头像": [
      "Avatars",
      "Avatar",
      "Avatar",
      "Avatar",
      "아바타"
    ],
    "保存角色": [
      "Enregistrer le personnage",
      "Guardar personaje",
      "Salva carattere",
      "Salvar personagem",
      "문자 저장"
    ],
    "记忆库": [
      "Bibliothèque de mémoire",
      "Biblioteca de memoria",
      "Libreria di memoria",
      "Biblioteca de memória",
      "메모리 라이브러리"
    ],
    "保存记忆": [
      "Économiser de la mémoire",
      "Ahorre memoria",
      "Salva memoria",
      "Salvar memória",
      "메모리 저장"
    ],
    "AI 压缩": [
      "Compression de l'IA",
      "Compresión AI",
      "Compressione AI",
      "Compressão AI",
      "인공지능 압축"
    ],
    "已保存": [
      "Enregistré",
      "Guardado",
      "Salvare",
      "Salvo",
      "저장"
    ],
    "保存中": [
      "Épargne",
      "Ahorro",
      "Risparmio",
      "Poupança",
      "저장"
    ],
    "任务分工": [
      "Affectations de tâches",
      "Asignaciones de tareas",
      "Assegnazioni di attività",
      "Atribuições de Tarefas",
      "작업 할당"
    ],
    "推理规划": [
      "Raisonnement et planification",
      "Razonamiento y planificación",
      "Ragionamento e pianificazione",
      "Raciocínio e planeamento",
      "추론 및 계획"
    ],
    "安全审查": [
      "Revue des opérations",
      "Revisión de la operación",
      "Revisione dell'operazione",
      "Revisão da operação",
      "운영 검토"
    ],
    "长时记忆压缩": [
      "Mémoire à long terme",
      "Memoria a largo plazo",
      "Memoria a lungo termine",
      "Memória de longo prazo",
      "장기 기억"
    ],
    "短时记忆压缩": [
      "Mémoire à court terme",
      "Memoria a corto plazo",
      "Memoria a breve termine",
      "Memória de curto prazo",
      "단기 기억"
    ],
    "感觉记忆压缩": [
      "Mémoire de session",
      "Memoria de sesión",
      "Memoria sessione",
      "Memória de sessão",
      "세션 메모리"
    ],
    "上下文压缩": [
      "Compression de contexte",
      "Compresión de contexto",
      "Compressione del contesto",
      "Compressão de contexto",
      "컨텍스트 압축"
    ],
    "主页模型": [
      "Modèle principal",
      "Modelo principal",
      "Modello principale",
      "Modelo principal",
      "주요 모델"
    ],
    "未指定": [
      "Non Attribué",
      "Sin asignar",
      "Non assegnato",
      "Não atribuído",
      "할당되지 않은"
    ],
    "本地演示": [
      "Démo locale",
      "Demostración local",
      "Demo locale",
      "Demonstração Local",
      "로컬 데모"
    ],
    "服务默认": [
      "Fournisseur par défaut",
      "Proveedor predeterminado",
      "Provider predefinito",
      "Padrão do provedor",
      "공급자 기본값"
    ],
    "推理强度": [
      "Effort de raisonnement",
      "Esfuerzo de razonamiento",
      "Sforzo di ragionamento",
      "Esforço de raciocínio",
      "추론 노력"
    ],
    "添加模型": [
      "Ajouter un modèle",
      "Añadir modelo",
      "Aggiungi modello",
      "Adicionar Modelo",
      "모델 추가"
    ],
    "编辑模型": [
      "Modifier le modèle",
      "Editar modelo",
      "Modifica modello",
      "Editar modelo",
      "모델 편집"
    ],
    "返回模型列表": [
      "Retour aux modèles",
      "Volver a modelos",
      "Torna ai modelli",
      "Voltar aos modelos",
      "모델로 돌아 가기"
    ],
    "服务名称": [
      "Nom du fournisseur",
      "Nombre del proveedor",
      "Nome provider",
      "Nome do Fornecedor",
      "공급자 이름"
    ],
    "模型 ID": [
      "Numéro de MODÈLE",
      "Identificación del Modelo",
      "ID modello",
      "ID do modelo",
      "모델 아이디"
    ],
    "上下文上限": [
      "Limite de contexte",
      "Límite de contexto",
      "Limite di contesto",
      "Limite de contexto",
      "컨텍스트 제한"
    ],
    "检测模型": [
      "Détecter les modèles",
      "Detectar modelos",
      "Rileva modelli",
      "Detectar modelos",
      "모델 감지"
    ],
    "支持图片输入": [
      "Entrée d'image",
      "Entrada de imagen",
      "Ingresso immagine",
      "Entrada de imagem",
      "이미지 입력"
    ],
    "保存修改": [
      "Enregistrer les modifications",
      "Guardar cambios",
      "Salva modifiche",
      "Salvar alterações",
      "변경 사항 저장"
    ],
    "取消编辑": [
      "Annuler la modification",
      "Cancelar edición",
      "Annulla modifica",
      "Cancelar a edição",
      "편집 취소"
    ],
    "调用方式": [
      "Connexion",
      "Conexión",
      "Collegamento",
      "Ligação",
      "연결"
    ],
    "本地": [
      "Locaux",
      "Locales",
      "Locale",
      "Local",
      "지역"
    ],
    "接口协议": [
      "Protocole",
      "Protocolo",
      "Protocollo",
      "Protocolo",
      "프로토콜"
    ],
    "运行程序": [
      "Exécutable",
      "Ejecutable",
      "Eseguibile",
      "Executável",
      "실행 가능"
    ],
    "工作目录": [
      "Répertoire de travail",
      "Directorio de trabajo",
      "Directory di lavoro",
      "Directório de trabalho",
      "작업 디렉토리"
    ],
    "启动参数": [
      "Arguments",
      "Argumentos",
      "Argomento",
      "Argumentos",
      "인수"
    ],
    "模型文件路径": [
      "Chemin du modèle",
      "Ruta del modelo",
      "Percorso modello",
      "Caminho do modelo",
      "모델 경로"
    ],
    "插件列表": [
      "Greffons",
      "Complementos",
      "Plug",
      "Plugins",
      "플러그인"
    ],
    "Skills 列表": [
      "Compétences",
      "Habilidades",
      "Abilità",
      "Competências",
      "기술"
    ],
    "MCP 列表": [
      "Serveurs MCP",
      "Servidores MCP",
      "Server MCP",
      "Servidores MCP",
      "서버"
    ],
    "导入扩展": [
      "Extension d'importation",
      "Extensión de importación",
      "Importa estensione",
      "Extensão da importação",
      "확장 가져오기"
    ],
    "添加 MCP": [
      "Ajouter un MCP",
      "Agregar MCP",
      "Aggiungi MCP",
      "Adicionar MCP",
      "추가"
    ],
    "编辑 MCP": [
      "Modifier le MCP",
      "Editar MCP",
      "Modifica MCP",
      "Editar MCP",
      "편집"
    ],
    "名称": [
      "Nom",
      "Nombre",
      "Nome",
      "Nome",
      "이름"
    ],
    "连接配置": [
      "Paramètres de connexion",
      "Configuración de conexión",
      "Impostazioni di connessione",
      "Definições de ligação",
      "연결 설정"
    ],
    "启用": [
      "Activer",
      "Activar",
      "Attiva",
      "Ativar",
      "활성화"
    ],
    "保存": [
      "Sauvegarder",
      "Guardar",
      "Salvare",
      "Salvar",
      "저장"
    ],
    "取消": [
      "Annuler",
      "Cancelar",
      "Annullare",
      "Cancelar",
      "취소"
    ],
    "拒绝": [
      "Refuser",
      "Negar",
      "Negare",
      "Negar",
      "거부"
    ],
    "允许这次": [
      "Autoriser une fois",
      "Permitir una vez",
      "Consentire una volta",
      "Permitir uma vez",
      "한 번 허용"
    ],
    "提交回答": [
      "Soumettre une réponse",
      "Enviar respuesta",
      "Invia risposta",
      "Enviar resposta",
      "답변 제출"
    ],
    "审批设置": [
      "Paramètres d'approbation",
      "Configuración de aprobación",
      "Impostazioni di approvazione",
      "Definições de aprovação",
      "승인 설정"
    ],
    "需要你的补充": [
      "Plus d'informations nécessaires",
      "Se necesita más información",
      "Maggiori informazioni necessarie",
      "Mais informações necessárias",
      "필요한 정보 더"
    ],
    "复制回复": [
      "Copier la réponse",
      "Copiar respuesta",
      "Copia risposta",
      "Copiar resposta",
      "답장 복사"
    ],
    "复制代码": [
      "Copier le code",
      "Copiar código",
      "Copia codice",
      "Copiar código",
      "코드 복사"
    ],
    "新建项目": [
      "Nouveau projet",
      "Nuevo proyecto",
      "Nuovo progetto",
      "Novo projecto",
      "새 프로젝트"
    ],
    "导入项目": [
      "Projet d'importation",
      "Proyecto de importación",
      "Importa progetto",
      "Projecto de importação",
      "프로젝트 가져오기"
    ],
    "导出项目": [
      "Projet d'exportation",
      "Proyecto de exportación",
      "Progetto di esportazione",
      "Projecto de exportação",
      "수출 프로젝트"
    ],
    "桌面预览": [
      "Aperçu du bureau",
      "Vista previa de escritorio",
      "Anteprima desktop",
      "Pré-visualização do ambiente de trabalho",
      "데스크톱 미리보기"
    ],
    "文档": [
      "Documentation",
      "Documentación",
      "Documentazione",
      "Documentação",
      "문서"
    ],
    "启动脚本": [
      "Script de démarrage",
      "Script de inicio",
      "Script di avvio",
      "Script de arranque",
      "시작 스크립트"
    ],
    "运行启动脚本": [
      "Exécuter le script de démarrage",
      "Ejecutar script de inicio",
      "Esegui script di avvio",
      "Executar o script de arranque",
      "시작 스크립트 실행"
    ],
    "资源": [
      "Actifs",
      "Activos",
      "Asset",
      "Activos",
      "자산"
    ],
    "上传资源": [
      "Télécharger des actifs",
      "Subir activos",
      "Carica risorse",
      "Carregar ativos",
      "자산 업로드"
    ],
    "空闲": [
      "Inactif",
      "Inactivo",
      "Inattivo",
      "Inactivo",
      "유휴"
    ],
    "聆听": [
      "Écoute",
      "Escuchando",
      "Ascolto",
      "Ouvir",
      "듣기"
    ],
    "操控": [
      "Contrôle",
      "Controlando",
      "Controllante",
      "Controlo",
      "제어"
    ],
    "退出程序": [
      "Quitter",
      "Salir",
      "Uscire",
      "Sair",
      "종료"
    ],
    "个性化": [
      "Personnaliser",
      "Personalizar",
      "Personalizzare",
      "Personalizar",
      "맞춤 설정"
    ],
    "能力": [
      "Capacités",
      "Capacidades",
      "Capacità",
      "Capacidades",
      "기능"
    ],
    "记录": [
      "Dossiers",
      "Registros",
      "Record",
      "Registos",
      "기록"
    ],
    "关于": [
      "Au sujet",
      "Acerca de",
      "Su",
      "Sobre",
      "약"
    ],
    "外观、启动与桌面行为": [
      "Apparence, lancement et comportement du bureau",
      "Apariencia, inicio y comportamiento del escritorio",
      "Aspetto, avvio e comportamento del desktop",
      "Aparência, lançamento e comportamento do ambiente de trabalho",
      "외관,실행 및 데스크톱 동작"
    ],
    "扩展能力、MonthShare 与 MCP 服务": [
      "Extensions, MonthShare et serveurs MCP",
      "Extensiones, MonthShare y servidores MCP",
      "Estensioni, MonthShare e server MCP",
      "Extensões, MonthShare e servidores MCP",
      "확장 기능, MonthShare 및 MCP 서버"
    ],
    "添加、测试与选择模型": [
      "Ajouter, tester et sélectionner des modèles",
      "Agregue, pruebe y seleccione modelos",
      "Aggiungere, testare e selezionare i modelli",
      "Adicionar, testar e seleccionar modelos",
      "모델 추가,테스트 및 선택"
    ],
    "为各项任务分配模型": [
      "Attribuez un modèle à chaque tâche",
      "Asigne un modelo a cada tarea",
      "Assegnare un modello a ciascuna attività",
      "Atribuir um modelo a cada tarefa",
      "각 작업에 모델 할당"
    ],
    "角色人格与记忆": [
      "Personnage et mémoire",
      "Personaje persona y memoria",
      "Carattere persona e memoria",
      "Personagem persona e memória",
      "캐릭터 페르소나와 메모리"
    ],
    "已归档的会话记录": [
      "Conversations archivées",
      "Conversaciones archivadas",
      "Conversazioni archiviate",
      "Conversas arquivadas",
      "보관된 대화"
    ],
    "背景与外观": [
      "Contexte et apparence",
      "Antecedentes y apariencia",
      "Sfondo e aspetto",
      "Antecedentes e aparência",
      "배경 및 외관"
    ],
    "让 AI 长期遵守的偏好": [
      "Préférences que l'IA devrait continuer à suivre",
      "Preferencias que la IA debería seguir",
      "Preferenze che l'IA dovrebbe continuare a seguire",
      "Preferências que a IA deve seguir",
      "인공지능이 계속 따라야 할 선호도"
    ],
    "主题与侧栏动画。": [
      "Animation du thème et de la barre latérale.",
      "Animación de tema y barra lateral.",
      "Tema e sidebar animazione.",
      "Tema e animação da barra lateral.",
      "테마 및 사이드 바 애니메이션."
    ],
    "主题模式": [
      "Thème",
      "Tema",
      "Tema",
      "Tema",
      "테마"
    ],
    "深色或浅色界面": [
      "Interface sombre ou claire",
      "Interfaz oscura o clara",
      "Interfaccia scura o chiara",
      "Interface escura ou clara",
      "어둡거나 밝은 인터페이스"
    ],
    "标题动画": [
      "Animation du titre",
      "Animación de título",
      "Titolo animazione",
      "Animação do título",
      "제목 애니메이션"
    ],
    "品牌星体表面的缓慢旋转风纹": [
      "Motifs de vent tournant lentement sur l'étoile de la marque",
      "Patrones de viento que giran lentamente en la estrella de la marca",
      "Modelli di vento lentamente rotanti sulla stella del marchio",
      "Padrões de vento de rotação lenta na estrela da marca",
      "브랜드 스타에 천천히 회전하는 바람 패턴"
    ],
    "自动": [
      "Automatique",
      "Auto",
      "Auto",
      "Auto",
      "자동"
    ],
    "完整": [
      "Plein",
      "Lleno",
      "Pieno",
      "Cheio",
      "전체"
    ],
    "精简": [
      "Réduit",
      "Reducido",
      "Ridotto",
      "Reduzido",
      "감소"
    ],
    "当前按「{0}」运行；自动模式会在低配机器上降级，并尊重系统的“减少动态效果”设置。": [
      "Fonctionne actuellement en mode \"{0}\". L'auto se réduit sur les machines bas de gamme et respecte le réglage de réduction du mouvement du système.",
      "Actualmente se ejecuta en modo\" {0}\". Auto se reduce a sí mismo en máquinas de gama baja y respeta la configuración de reducción de movimiento del sistema.",
      "Attualmente in esecuzione in modalità \"{0}\". Auto si riduce su macchine di fascia bassa e rispetta l'impostazione del sistema reduce-motion.",
      "Actualmente em execução no modo \"{0}\". O automóvel reduz-se em máquinas low-end e respeita o ajuste do Reduzir-movimento do sistema.",
      "현재\"{0}\"모드에서 실행 중입니다. 자동은 저가형 기계에서 자신을 줄이고 시스템 감소 모션 설정을 존중합니다."
    ],
    "启动与窗口": [
      "Lancement et fenêtre",
      "Lanzamiento y ventana",
      "Avvio e finestra",
      "Lançamento e janela",
      "시작 및 창"
    ],
    "登录 Windows 后自动运行 Aelunae": [
      "Démarrez Aelunae après vous être connecté à Windows",
      "Inicie Aelunae después de iniciar sesión en Windows",
      "Avviare Aelunae dopo aver effettuato l'accesso a Windows",
      "Inicie o Aelunae depois de iniciar sessão no Windows",
      "로그인한 후 시작"
    ],
    "把角色放到桌面上，随时呼出": [
      "Placez le personnage sur votre bureau et appelez-le à tout moment",
      "Pon el personaje en tu escritorio y llámalo en cualquier momento",
      "Metti il personaggio sul tuo desktop e richiamalo in qualsiasi momento",
      "Coloque o personagem em sua área de trabalho e chame-o a qualquer momento",
      "바탕 화면에 문자를 넣어 언제든지 호출"
    ],
    "编辑角色外观与运行代码": [
      "Modifiez l'apparence et le code du personnage",
      "Edite la apariencia y el código del personaje",
      "Modificare l'aspetto del carattere e il codice",
      "Editar a aparência e o código do personagem",
      "문자 모양 및 코드 편집"
    ],
    "输入与显示": [
      "Saisie et affichage",
      "Entrada y visualización",
      "Ingresso e visualizzazione",
      "Entrada e exibição",
      "입력 및 표시"
    ],
    "在主页显示文字输入区": [
      "Afficher la saisie de texte sur l'écran d'accueil",
      "Mostrar la entrada de texto en la pantalla de inicio",
      "Mostra il testo inserito nella schermata iniziale",
      "Mostrar a entrada de texto no ecrã inicial",
      "홈 화면에 텍스트 입력 표시"
    ],
    "已配置的模型": [
      "Modèles configurés",
      "Modelos configurados",
      "Modelli configurati",
      "Modelos configurados",
      "구성된 모델"
    ],
    "已配置的 {0} 模型": [
      "Modèles {0} configurés",
      "Modelos configurados {0}",
      "Configurato {0} modelli",
      "Modelos {0} configurados",
      "구성된 {0} 모델"
    ],
    "还没有添加任何模型。": [
      "Aucun modèle n'a encore été ajouté.",
      "Aún no se han agregado modelos.",
      "Nessun modello è stato ancora aggiunto.",
      "Ainda não foram adicionados modelos.",
      "아직 모델이 추가되지 않았습니다."
    ],
    "添加一个云端服务或本地模型后即可开始对话。": [
      "Ajoutez un service cloud ou un modèle local pour commencer à discuter.",
      "Agregue un servicio en la nube o un modelo local para comenzar a chatear.",
      "Aggiungi un servizio cloud o un modello locale per iniziare a chattare.",
      "Adicione um serviço de nuvem ou um modelo local para começar a conversar.",
      "클라우드 서비스 또는 로컬 모델을 추가하여 채팅을 시작합니다."
    ],
    "添加": [
      "Ajouter",
      "Añadir",
      "Aggiungere",
      "Adicionar",
      "추가"
    ],
    "从常用服务商快速配置，或手动填写。": [
      "Choisissez un service commun ou remplissez tout vous-même.",
      "Elija un servicio común o complete todo en usted mismo.",
      "Scegli un servizio comune o riempi tutto in te stesso.",
      "Escolha um serviço comum ou preencha tudo em si mesmo.",
      "일반적인 서비스를 선택,또는 자신에 모든 것을 채우기."
    ],
    "当前": [
      "Courant",
      "Corriente",
      "Attuale",
      "Corrente",
      "현재"
    ],
    "自定义配置": [
      "Configuration personnalisée",
      "Configuración personalizada",
      "Configurazione personalizzata",
      "Configuração personalizada",
      "사용자 지정 구성"
    ],
    "返回服务商列表": [
      "Retour aux fournisseurs",
      "Volver a proveedores",
      "Torna ai fornitori",
      "Voltar aos fornecedores",
      "공급자로 돌아 가기"
    ],
    "选择服务商后会自动填好地址与常用模型，你只需要补上 API Key。": [
      "Choisir un service remplit le point de terminaison et un modèle commun — vous ajoutez uniquement la clé API.",
      "Al elegir un servicio, se completa el punto final y un modelo común — solo agrega la clave API.",
      "La scelta di un servizio riempie l'endpoint e un modello comune: si aggiunge solo la chiave API.",
      "Escolher um serviço preenche o endpoint e um modelo comum — você só adiciona a chave de API.",
      "서비스를 선택하면 끝점과 공통 모델이 채워집니다."
    ],
    "自定义模型": [
      "Modèle personnalisé",
      "Modelo personalizado",
      "Modello personalizzato",
      "Modelo personalizado",
      "주문 모형"
    ],
    "手动填写全部参数": [
      "Remplissez vous-même chaque champ",
      "Complete todos los campos usted mismo",
      "Compila tu stesso ogni campo",
      "Preencha você mesmo todos os campos",
      "모든 필드를 직접 채우십시오"
    ],
    "主要内容": [
      "Modèles primaires",
      "Modelos primarios",
      "Modelli primari",
      "Modelos primários",
      "1 차 모델"
    ],
    "主页对话模型": [
      "Modèle de discussion principal",
      "Modelo de chat principal",
      "Principale modello di chat",
      "Modelo de chat principal",
      "주요 채팅 모델"
    ],
    "附属 LLM": [
      "Maîtrise auxiliaire",
      "LLM Auxiliar",
      "LLM ausiliario",
      "LLM auxiliar",
      "보조법인"
    ],
    "用于标题与轻量任务，可留空": [
      "Utilisé pour les titres et les tâches légères; peut être vide",
      "Se usa para títulos y tareas ligeras; puede estar vacío",
      "Utilizzato per titoli e compiti leggeri; può essere vuoto",
      "Usado para títulos e tarefas leves; pode estar vazio",
      "제목 및 가벼운 작업에 사용됨;비어 있을 수 있음"
    ],
    "留空则使用：{0}": [
      "Retombe à: {0}",
      "Vuelve a: {0}",
      "Ritorna a: {0}",
      "Recua para: {0}",
      "다시 폭포:{0}"
    ],
    "推理与审查": [
      "Raisonnement et révision",
      "Razonamiento y revisión",
      "Ragionamento e revisione",
      "Fundamentação e revisão",
      "추론 및 검토"
    ],
    "在正式回答前提供规划或复核。留空即关闭。": [
      "Plans ou critiques avant la réponse. Laissez vide pour désactiver.",
      "Planes o revisiones antes de la respuesta. Dejar vacío para deshabilitar.",
      "Piani o recensioni prima della risposta. Lasciare vuoto per disabilitare.",
      "Planos ou revisões antes da resposta. Deixe vazio para desativar.",
      "답변 전에 계획 또는 리뷰. 비활성화 빈 둡니다."
    ],
    "记忆与上下文": [
      "Mémoire et contexte",
      "Memoria y contexto",
      "Memoria e contesto",
      "Memória e contexto",
      "메모리 및 컨텍스트"
    ],
    "压缩长期记忆时使用的模型。": [
      "Le modèle utilisé pour compresser la mémoire à long terme.",
      "El modelo utilizado para comprimir la memoria a largo plazo.",
      "Il modello utilizzato per comprimere la memoria a lungo termine.",
      "O modelo utilizado para comprimir a memória de longo prazo.",
      "장기 기억을 압축하는 데 사용되는 모델입니다."
    ],
    "基本信息": [
      "Détails de base",
      "Detalles básicos",
      "Dettagli di base",
      "Pormenores básicos",
      "기본 세부 정보"
    ],
    "角色名称决定记忆文件的名字。": [
      "Le nom décide du nom du fichier mémoire.",
      "El nombre decide el nombre del archivo de memoria.",
      "Il nome decide il nome del file di memoria.",
      "O nome decide o nome do ficheiro de memória.",
      "이름은 메모리 파일 이름을 결정합니다."
    ],
    "按范围保存，AI 会在对话时读取对应内容。": [
      "Enregistré par portée; l'IA lit le contenu correspondant pendant une discussion.",
      "Guardado por ámbito; la IA lee el contenido coincidente durante un chat.",
      "Salvato per ambito; l'IA legge il contenuto corrispondente durante una chat.",
      "Salvo por escopo; a IA lê o conteúdo correspondente durante um bate-papo.",
      "범위 당 저장;인공 지능은 채팅 중에 일치하는 콘텐츠를 읽습니다."
    ],
    "名称由来": [
      "Origine du nom",
      "Origen del nombre",
      "Nome origine",
      "Nome origem",
      "이름 원산지"
    ],
    "Aelunae（水委一，Alpha Eridani）是波江座最亮的星，也是已知自转最快的恒星之一：约 250 km/s 的自转把它压成明显的扁球，并甩出一圈高温赤道盘。侧栏的标志就是按这个形状画的。": [
      "Aelunae (Alpha Eridani) est l'étoile la plus brillante d'Eridanus et l'une des plus rapides connues: une rotation à environ 250 km/s l'aplatit en un sphéroïde marqué et projette un disque équatorial chaud. La marque de la barre latérale est dessinée sur cette forme.",
      "Aelunae (Alpha Eridani) es la estrella más brillante de Eridanus y una de las que gira más rápido que se conocen: la rotación a unos 250 km / s la aplana en un esferoide marcado y arroja un disco ecuatorial caliente. La marca de la barra lateral se dibuja con esa forma.",
      "Aelunae (Alpha Eridani) è la stella più luminosa di Eridanus e una delle più veloci a girare conosciute: la rotazione a circa 250 km/s la appiattisce in uno sferoide marcato e getta fuori un disco equatoriale caldo. Il marchio della barra laterale è disegnato a quella forma.",
      "Aelunae (Alpha Eridani) é a estrela mais brilhante de Eridanus e uma das de rotação mais rápida conhecida: a rotação a cerca de 250 km/s achata-a num esferóide marcado e lança um disco equatorial quente. A marca da barra lateral é desenhada para essa forma.",
      "Aelunae(알파 에리다니)는 에리다누스 에서 가장 밝은 별 이며,알려진 것 중 가장 빠르게 회전하는 별 중 하나 이다.약 250 킬로미터/초 의 회전 은 그 별 을 뚜렷 한 구형 으로 평평 하게 하고 뜨거운 적도 원반 을 던진다. 사이드바 마크가 그 모양으로 그려집니다."
    ],
    "星官": [
      "Astérisme chinois",
      "Asterismo chino",
      "Asterismo cinese",
      "Asterismo Chinês",
      "중국어 별자리"
    ],
    "光谱型": [
      "Type spectral",
      "Tipo espectral",
      "Tipo spettrale",
      "Tipo espectral",
      "스펙트럼 유형"
    ],
    "自转速度": [
      "Vitesse de rotation",
      "Velocidad de rotación",
      "Velocità di rotazione",
      "Velocidade de rotação",
      "회전 속도"
    ],
    "特征": [
      "Caractéristique",
      "Característica",
      "Caratteristica",
      "Característica",
      "특징"
    ],
    "运行信息": [
      "Informations d'exécution",
      "Información de tiempo de ejecución",
      "Informazioni di runtime",
      "Informações de tempo de execução",
      "런타임 정보"
    ],
    "模型数量": [
      "Modèles",
      "Modelos",
      "Modello",
      "Modelos",
      "모델"
    ],
    "规则": [
      "Règles",
      "Reglas",
      "Regole",
      "Regras",
      "규칙"
    ],
    "关于规则": [
      "À propos des règles",
      "Acerca de las reglas",
      "A proposito di regole",
      "Sobre regras",
      "규칙에 대해"
    ],
    "规则会随每次对话一起发送，作为你长期的偏好；它不能覆盖安全边界，遇到冲突时以安全规则为准。": [
      "Les règles sont envoyées avec chaque conversation en tant que préférences permanentes. Ils ne peuvent pas outrepasser les limites de la sécurité — lorsqu'ils sont en conflit, la sécurité l'emporte.",
      "Las reglas se envían con cada conversación como preferencias permanentes. No pueden anular los límites de seguridad; cuando entran en conflicto, la seguridad gana.",
      "Le regole vengono inviate con ogni conversazione come preferenze in piedi. Non possono superare i limiti di sicurezza-quando sono in conflitto, la sicurezza vince.",
      "As regras são enviadas com cada conversa como preferências permanentes. Não podem ultrapassar os limites de segurança — quando entram em conflito, a segurança vence.",
      "규칙은 서 환경 설정으로 모든 대화와 함께 전송됩니다. 그들은 안전 경계를 무시할 수 없습니다—충돌 할 때 안전이 승리합니다."
    ],
    "已启用 {0} 条，共 {1} 条。规则按列表顺序生效，越靠下的规则优先级越高。": [
      "{0} sur {1} activé. Les règles s'appliquent dans l'ordre de la liste; les entrées inférieures ont la priorité.",
      "{0} de {1} habilitado. Las reglas se aplican en orden de lista; las entradas inferiores tienen prioridad.",
      "{0} di {1} abilitato. Le regole si applicano in ordine di lista; le voci inferiori hanno la priorità.",
      "{0} de {1} habilitado. As regras aplicam-se por ordem de lista; as entradas inferiores têm prioridade.",
      "{1}개 중 {0}개가 활성화되었습니다. 규칙은 목록 순서대로 적용되며 아래 규칙이 우선합니다."
    ],
    "我的规则": [
      "Mes règles",
      "Mis reglas",
      "Le mie regole",
      "As minhas regras",
      "내 규칙"
    ],
    "还没有规则。可以从下面的模板开始，或新建一条。": [
      "Pas encore de règles. Commencez à partir d'un modèle ci-dessous ou écrivez le vôtre.",
      "Aún no hay reglas. Comience con una plantilla a continuación o escriba la suya propia.",
      "Ancora nessuna regola. Inizia da un modello qui sotto o scrivi il tuo.",
      "Ainda não há regras. Comece a partir de um modelo abaixo ou escreva o seu próprio.",
      "아직 규칙이 없습니다. 아래의 템플릿에서 시작,또는 자신을 쓰기."
    ],
    "新建规则": [
      "Nouvelle règle",
      "Nueva regla",
      "Nuova regola",
      "Nova regra",
      "새로운 규칙"
    ],
    "编辑规则": [
      "Modifier la règle",
      "Editar regla",
      "Modifica regola",
      "Editar Regra",
      "규칙 편집"
    ],
    "删除规则": [
      "Supprimer la règle",
      "Eliminar regla",
      "Elimina regola",
      "Excluir regra",
      "규칙 삭제"
    ],
    "保存规则": [
      "Enregistrer la règle",
      "Guardar regla",
      "Salva regola",
      "Salvar Regra",
      "규칙 저장"
    ],
    "添加规则": [
      "Ajouter une règle",
      "Agregar regla",
      "Aggiungi regola",
      "Adicionar Regra",
      "규칙 추가"
    ],
    "未命名规则": [
      "Règle sans titre",
      "Regla sin título",
      "Regola senza titolo",
      "Regra sem título",
      "제목 없는 규칙"
    ],
    "标题": [
      "Titre",
      "Título",
      "Titolo",
      "Título",
      "제목"
    ],
    "分类": [
      "Catégorie",
      "Categoría",
      "Categoria",
      "Categoria",
      "카테고리"
    ],
    "规则内容": [
      "Texte de la règle",
      "Texto de la regla",
      "Testo della regola",
      "Texto da regra",
      "규칙 텍스트"
    ],
    "已暂停": [
      "En Pause",
      "En pausa",
      "Sostare",
      "Pausado",
      "일시 중지됨"
    ],
    "暂停这条规则": [
      "Suspendre cette règle",
      "Pausa esta regla",
      "Metti in pausa questa regola",
      "Pausar esta regra",
      "이 규칙 일시 중지"
    ],
    "启用这条规则": [
      "Activer cette règle",
      "Habilitar esta regla",
      "Abilita questa regola",
      "Ativar esta regra",
      "이 규칙 사용"
    ],
    "模板": [
      "Modèles",
      "Plantillas",
      "Modello",
      "Modelos",
      "템플릿"
    ],
    "点击即可加入，之后再按需要修改。": [
      "Cliquez pour ajouter, puis modifiez si nécessaire.",
      "Haga clic para agregar y luego edite según sea necesario.",
      "Fai clic per aggiungere, quindi modifica secondo necessità.",
      "Clique para adicionar e, em seguida, edite conforme necessário.",
      "클릭하여 추가한 다음 필요에 따라 편집합니다."
    ],
    "按列表顺序生效": [
      "S'applique dans l'ordre de la liste",
      "Se aplica en orden de lista",
      "Si applica in ordine di lista",
      "Aplica - se por ordem de lista",
      "목록 순서로 적용"
    ],
    "规则已保存": [
      "Règle enregistrée",
      "Regla guardada",
      "Regola salvata",
      "Regra guardada",
      "저장된 규칙"
    ],
    "已添加": [
      "Ajouté",
      "Añadido",
      "Aggiungere",
      "Adicionado",
      "추가"
    ],
    "这条模板已经在列表里了": [
      "Ce modèle est déjà dans la liste",
      "Esa plantilla ya está en la lista",
      "Questo modello è già nella lista",
      "Esse modelo já está na lista",
      "이 템플릿은 이미 목록에 있습니다"
    ],
    "请填写标题或规则内容": [
      "Entrez un titre ou un texte de règle",
      "Ingrese un título o algún texto de regla",
      "Inserisci un titolo o un testo di regola",
      "Insira um título ou algum texto de regra",
      "제목 또는 규칙 텍스트를 입력합니다"
    ],
    "回答方式": [
      "Répondre",
      "Respondiendo",
      "Answering",
      "Responder",
      "응답"
    ],
    "语言与措辞": [
      "Langue et libellé",
      "Lenguaje y redacción",
      "Lingua e formulazione",
      "Língua e redacção",
      "언어 및 문구"
    ],
    "代码与工程": [
      "Code et ingénierie",
      "Código e ingeniería",
      "Codice e ingegneria",
      "Código e engenharia",
      "코드 및 엔지니어링"
    ],
    "工作流程": [
      "Flux de Travail",
      "Flujo de Trabajo",
      "Flusso",
      "Fluxo de trabalho",
      "워크플로우"
    ],
    "安全与边界": [
      "Sécurité et limites",
      "Seguridad y límites",
      "Sicurezza e confini",
      "Segurança e limites",
      "안전과 경계"
    ],
    "其他": [
      "Autres",
      "Otros",
      "Altri",
      "Outros",
      "다른"
    ],
    "先给结论": [
      "Dirigez avec la réponse",
      "Liderar con la respuesta",
      "Guida con la risposta",
      "Liderar com a resposta",
      "답변 리드"
    ],
    "回答时先给出结论或可执行的结果，再补充必要的解释；不要用铺垫开场。": [
      "Donnez d'abord la conclusion ou le résultat exploitable, puis l'explication dont il a besoin. Sautez l'échauffement.",
      "Dé primero la conclusión o el resultado procesable, luego la explicación que necesita. Sáltate el calentamiento.",
      "Dai prima la conclusione o il risultato perseguibile, quindi la spiegazione di cui ha bisogno. Salta il riscaldamento.",
      "Dê a conclusão ou o resultado acionável primeiro, depois a explicação de que necessita. Ignore o aquecimento.",
      "결론 또는 실행 가능한 결과를 먼저 제공 한 다음 필요한 설명을 제공하십시오. 워밍업을 건너 뜁니다."
    ],
    "不重复已知信息": [
      "Ne répétez pas ce qui est connu",
      "No repitas lo que se sabe",
      "Non ripetere ciò che è noto",
      "Não repita o que é conhecido",
      "알려진 것을 반복하지 마십시오."
    ],
    "不要复述我刚刚说过的话，也不要总结你已经完成的步骤，除非我明确要求。": [
      "Ne reformulez pas ce que je viens de dire et ne récapitulez pas les étapes que vous avez déjà terminées à moins que je ne vous le demande.",
      "No repita lo que acabo de decir y no recapitule los pasos que ya terminó a menos que se lo pida.",
      "Non ripetere quello che ho appena detto, e non ricapitolare passi che già finito a meno che non chiedo.",
      "Não reafirmeis o que acabo de dizer e não recapituleis os passos que já terminastes, a menos que eu peça.",
      "내가 방금 말한 것을 다시 말하지 말고,내가 묻지 않는 한 이미 끝난 단계를 요약하지 마십시오."
    ],
    "保持简洁": [
      "Restez concis",
      "Manténgalo conciso",
      "Tienilo conciso",
      "Mantenha-o conciso",
      "간결 유지"
    ],
    "能用一段说清楚的不要写三段，不堆砌小标题和列表。": [
      "Si un paragraphe suffit, n'en écrivez pas trois. Pas de remplissage avec des en-têtes et des listes.",
      "Si un párrafo es suficiente, no escriba tres. Sin relleno con encabezados y listas.",
      "Se un paragrafo è sufficiente, non scriverne tre. Nessuna imbottitura con intestazioni ed elenchi.",
      "Se um parágrafo for suficiente, não escreva três. Sem preenchimento com títulos e listas.",
      "한 단락이 충분하다면 세 개를 쓰지 마십시오. 제목 및 목록이있는 패딩이 없습니다."
    ],
    "沿用项目风格": [
      "Correspondre au style du projet",
      "Coincidir con el estilo del proyecto",
      "Abbina lo stile del progetto",
      "Corresponder ao estilo do projeto",
      "프로젝트 스타일 일치"
    ],
    "修改代码时沿用项目现有的命名、注释密度和目录结构；不要顺手重构无关代码。": [
      "Lors de la modification du code, suivez la dénomination existante du projet, la densité des commentaires et la mise en page. Ne refactorisez pas de code non lié en cours de route.",
      "Al editar el código, siga el nombre existente del proyecto, la densidad de comentarios y el diseño. No refactorice código no relacionado en el camino.",
      "Durante la modifica del codice, seguire la denominazione esistente del progetto, la densità dei commenti e il layout. Non refactoring codice non correlato lungo la strada.",
      "Ao editar o código, Siga a nomenclatura existente do projeto, a densidade de comentários e o layout. Não refatore código não relacionado ao longo do caminho.",
      "코드를 편집 할 때 프로젝트 기존 이름 지정,주석 밀도 및 레이아웃을 따르십시오. 길을 따라 관련없는 코드를 리팩터링하지 마십시오."
    ],
    "改完自测": [
      "Vérifiez vos propres modifications",
      "Verifique sus propios cambios",
      "Verifica le tue modifiche",
      "Verifique suas próprias alterações",
      "자신의 변경 사항 확인"
    ],
    "每次改完代码后运行相关测试或最小验证，并如实报告结果，包括失败的部分。": [
      "Après chaque changement de code, exécutez les tests pertinents ou une vérification minimale, et signalez honnêtement le résultat, y compris les échecs.",
      "Después de cada cambio de código, ejecute las pruebas relevantes o una verificación mínima, e informe el resultado honestamente, incluidas las fallas.",
      "Dopo ogni modifica del codice, esegui i test pertinenti o un controllo minimo e riporta il risultato onestamente, inclusi gli errori.",
      "Após cada alteração de código, execute os testes relevantes ou uma verificação mínima e relate o resultado honestamente, incluindo falhas.",
      "각 코드 변경 후 관련 테스트 또는 최소한의 검사를 실행하고 실패를 포함하여 결과를 정직하게보고하십시오."
    ],
    "大改动先说明": [
      "Expliquez d'abord les grands changements",
      "Explique primero los cambios grandes",
      "Spiega prima i grandi cambiamenti",
      "Explique as grandes mudanças primeiro",
      "큰 변화를 먼저 설명하십시오."
    ],
    "涉及多文件或不可逆的改动前，先用一两句话说明将要做什么并等我确认。": [
      "Avant des modifications multifichiers ou irréversibles, dites en une phrase ou deux ce que vous vous apprêtez à faire et attendez ma confirmation.",
      "Antes de realizar cambios irreversibles o de varios archivos, diga en una oración o dos lo que está a punto de hacer y espere mi confirmación.",
      "Prima di modifiche multi-file o irreversibili, dì in una frase o due cosa stai per fare e attendi la mia conferma.",
      "Antes de alterações múltiplas ou irreversíveis, diga numa ou duas frases o que está prestes a fazer e aguarde a minha confirmação.",
      "멀티 파일 또는 돌이킬 수없는 변화하기 전에,당신이 할 내 확인을 기다릴에 대해 무엇을 문장 또는 두에 말한다."
    ],
    "不猜密钥": [
      "Ne devine jamais les secrets",
      "Nunca adivines secretos",
      "Non indovinare mai i segreti",
      "Nunca adivinhe segredos",
      "비밀 을 결코 추측 하지 말라"
    ],
    "不要读写任何密钥、令牌或凭据文件，也不要把它们写进代码、日志或提交内容。": [
      "Ne lisez ni n'écrivez aucune clé, jeton ou fichier d'informations d'identification, et ne les mettez jamais dans du code, des journaux ou des validations.",
      "No lea ni escriba ninguna clave, token o archivo de credenciales, y nunca los coloque en código, registros o confirmaciones.",
      "Non leggere o scrivere alcuna chiave, token o file di credenziali e non inserirli mai in codice, registri o commit.",
      "Não leia ou escreva qualquer arquivo de chave, token ou credencial e nunca os coloque em código, logs ou commits.",
      "키,토큰 또는 자격 증명 파일을 읽거나 쓰지 말고 코드,로그 또는 커밋에 넣지 마십시오."
    ],
    "火山引擎": [
      "Moteur de Volcan",
      "Motor Volcano",
      "Motore Vulcano",
      "Volcano Engine",
      "화산 엔진"
    ],
    "火山引擎 · 豆包": [
      "Moteur volcan * Doubao",
      "Motor Volcano * Doubao",
      "Motore Vulcano * Doubao",
      "Motor Do Vulcão * Doubao",
      "화산 엔진*두바오"
    ],
    "阿里云": [
      "Nuage d'Alibaba",
      "Nube de Alibaba",
      "Alibaba Cloud",
      "Alibaba Cloud",
      "알리바바 클라우드"
    ],
    "阿里云 · 百炼": [
      "Alibaba Cloud · Bailian",
      "Nube de Alibaba * Bailian",
      "Alibaba Cloud * Bailian",
      "Alibaba Cloud * Bailian",
      "알리바바 클라우드*바일리안"
    ],
    "Bigmodel · 智谱": [
      "Grandmodèle * Zhipu",
      "Bigmodel * Zhipu",
      "Grande Modello * Zhipu",
      "Bigmodel * Zhipu",
      "빅모델*지푸"
    ],
    "小米 MIMO": [
      "Xiaomi MIMO",
      "Xiaomi MIMO",
      "Xiaomi MIMO",
      "Xiaomi Mimo",
      "샤오미 미모"
    ],
    "硅基流动": [
      "Écoulement de silicone",
      "Flujo de silicona",
      "SiliconFlow",
      "SiliconFlow",
      "실리콘 플로우"
    ],
    "腾讯云": [
      "Nuage de Tencent",
      "Nube de Tencent",
      "Tencent Cloud",
      "Tencent Cloud",
      "텐센트 클라우드"
    ],
    "腾讯云 · 混元": [
      "Nuage de Tencent * Hunyuan",
      "Nube de Tencent * Hunyuan",
      "Tencent Cloud * Hunyuan",
      "Tencent Cloud * Hunyuan",
      "텐센트 클라우드*훈원"
    ],
    "本地模型文件": [
      "Fichier de modèle local",
      "Archivo de modelo local",
      "File modello locale",
      "Ficheiro do Modelo Local",
      "로컬 모델 파일"
    ],
    "加载中": [
      "Chargement",
      "Cargando",
      "Caricamento",
      "Carregamento",
      "로드 중"
    ],
    "自动模式会在低配机器上降级，并尊重系统的“减少动态效果”设置。": [
      "Le mode automatique se réduit sur les machines bas de gamme et respecte le réglage de réduction du mouvement du système.",
      "El modo automático se reduce a sí mismo en máquinas de gama baja y respeta la configuración de reducción de movimiento del sistema.",
      "La modalità auto si riduce su macchine di fascia bassa e rispetta l'impostazione del sistema reduce-motion.",
      "O modo automático reduz - se em máquinas de gama baixa e respeita a definição de redução de movimento do sistema.",
      "자동 모드는 저가형 시스템에서 자체적으로 감소하고 시스템 감소 모션 설정을 존중합니다."
    ],
    "水委一 · 波江座 α": [
      "Alpha Eridani",
      "Alfa Eridani",
      "Alfa Eridani",
      "Alpha Eridani",
      "알파 에리다니"
    ],
    "约 250 km/s": [
      "Environ 250 km / s",
      "Alrededor de 250 km / s",
      "Circa 250 km / s",
      "Cerca de 250 km / s",
      "약 250 킬로미터/초"
    ],
    "已知最扁的恒星之一": [
      "L'une des étoiles les plus plates connues",
      "Una de las estrellas más planas conocidas",
      "Una delle stelle più piatte conosciute",
      "Uma das estrelas mais planas conhecidas",
      "알려진 가장 평평한 별 중 하나"
    ],
    "观察": [
      "Observer",
      "Observar",
      "Osservare",
      "Observar",
      "관찰"
    ],
    "读取控件": [
      "Contrôles de lecture",
      "Controles de lectura",
      "Controlli di lettura",
      "Controlos de leitura",
      "컨트롤 읽기"
    ],
    "操控并复核": [
      "Agir et vérifier",
      "Actuar y verificar",
      "Agire e verificare",
      "Agir e verificar",
      "행동 및 확인"
    ],
    "正在操控": [
      "Acteur",
      "Actuación",
      "Agire",
      "Acção",
      "연기"
    ],
    "开启后，长时间对话达到阈值时自动摘要并接续到新会话，旧会话归档；关闭时不触发": [
      "Lorsqu'elle est activée, une longue conversation est résumée et poursuivie dans une nouvelle session une fois qu'elle atteint le seuil; l'ancienne session est archivée. Désactivé désactive cela.",
      "Cuando está activada, una conversación larga se resume y continúa en una nueva sesión una vez que alcanza el umbral; la sesión anterior se archiva. Desactivado deshabilita esto.",
      "Quando è attiva, una lunga conversazione viene riassunta e continuata in una nuova sessione una volta raggiunta la soglia; la vecchia sessione viene archiviata. Off disabilita questo.",
      "Quando ligado, uma longa conversa é resumida e continuada em uma nova sessão assim que atinge o limite; a sessão antiga é arquivada. Off desativa isso.",
      "켜지면 긴 대화가 요약되고 임계값에 도달하면 새로운 세션에서 계속됩니다.이전 세션은 보관됩니다. 꺼짐 이 비활성화."
    ],
    "连续工具调用达到该次数后接续（默认 60）。压缩也计一次。": [
      "Continuez après ces nombreux appels d'outils consécutifs (60 par défaut). Un compactage compte une fois.",
      "Continúe después de tantas llamadas consecutivas a la herramienta (valor predeterminado 60). Una compactación cuenta una vez.",
      "Continuare dopo questo molte chiamate strumento consecutive (default 60). Una compattazione conta una volta.",
      "Continuar após este muitas chamadas de Ferramenta consecutivas (padrão 60). Uma compactação conta uma vez.",
      "이 많은 연속 도구 호출 후에 계속하십시오(기본값 60). 압축은 한 번 계산됩니다."
    ],
    "侧边栏透明度": [
      "Transparence de la barre latérale",
      "Transparencia de la barra lateral",
      "Trasparenza barra laterale",
      "Transparência da barra lateral",
      "사이드 바 투명성"
    ],
    "0% 侧边栏完全不透明；调高后可透过侧边栏看到背后的壁纸，壁纸本身不随侧边栏伸缩。": [
      "À 0%, la barre latérale est complètement opaque; soulevez - la pour voir le papier peint derrière la barre latérale. Le papier peint lui - même ne s'étire pas avec la barre latérale.",
      "Al 0%, la barra lateral está completamente opaca; levántela para ver el fondo de pantalla detrás de la barra lateral. El fondo de pantalla en sí no se estira con la barra lateral.",
      "Allo 0% la barra laterale è completamente opaca; alzala per vedere lo sfondo dietro la barra laterale. Lo sfondo stesso non si allunga con la barra laterale.",
      "Em 0%, a barra lateral é totalmente opaca; levante-a para ver o papel de parede atrás da barra lateral. O papel de parede em si não se estende com a barra lateral.",
      "0%에서 사이드바는 완전히 불투명합니다.사이드바 뒤에 있는 벽지를 보기 위해 올립니다. 벽지 자체는 사이드 바 스트레칭하지 않습니다."
    ],
    "智能": [
      "Intelligent",
      "Inteligente",
      "Smart",
      "Smart",
      "스마트"
    ],
    "与通用思考档位分别设置；选择后对后续执行请求生效。": [
      "Défini séparément du niveau de réflexion général; s'applique aux demandes d'exécution ultérieures.",
      "Establecido por separado del nivel de pensamiento general; se aplica a solicitudes de ejecución posteriores. ",
      "Impostare separatamente dal livello di pensiero generale; si applica alle richieste di esecuzione successive.",
      "Definido separadamente do nível de pensamento geral; aplica-se a pedidos de execução subsequentes.",
      "일반적인 사고 수준과는 별도로 설정되며 후속 실행 요청에 적용됩니다."
    ],
    "还没有程序记忆。完成一次桌面操作后，插件会自动记录该程序有效的定位方式。": [
      "Pas encore de mémoire de programme. Après une action sur le bureau, le plugin enregistre quel localisateur a fonctionné pour ce programme.",
      "Aún no hay memoria de programa. Después de una acción de escritorio, el complemento registra qué localizador funcionó para ese programa.",
      "Nessuna memoria di programma ancora. Dopo un'azione desktop, il plugin registra quale localizzatore ha funzionato per quel programma.",
      "Ainda não há memória de programa. Depois de uma acção no ambiente de trabalho, o plugin regista qual o localizador que funcionou para esse programa.",
      "아직 프로그램 메모리가 없습니다. 하나의 데스크톱 작업 후 플러그인은 해당 프로그램에 대해 어떤 로케이터가 작동했는지 기록합니다."
    ],
    "执行思考模式": [
      "Mode de pensée d'exécution",
      "Modo de pensamiento de ejecución",
      "Modalità di pensiero di esecuzione",
      "Modo de pensamento de execução",
      "실행 사고 모드"
    ],
    "坐标明确或小事不再额外思考": [
      "Évitez de réfléchir davantage pour obtenir des coordonnées claires ou de petites étapes",
      "Omita pensamientos adicionales para obtener coordenadas claras o pequeños pasos",
      "Salta il pensiero extra per coordinate chiare o piccoli passi",
      "Ignorar o pensamento extra para coordenadas claras ou pequenos passos",
      "명확한 좌표 또는 작은 단계에 대한 추가 사고 건너 뛰기"
    ],
    "按模型支持关闭额外推理": [
      "Désactivez le raisonnement supplémentaire lorsque le modèle le prend en charge",
      "Desactive el razonamiento adicional cuando el modelo lo admita",
      "Disattiva il ragionamento extra quando il modello lo supporta",
      "Desative o raciocínio extra quando o modelo o suportar",
      "모델이 지원할 때 추가 추론을 끕니다"
    ],
    "始终使用模型支持的思考": [
      "Utilisez toujours la réflexion que le modèle soutient",
      "Utilice siempre el pensamiento que respalda el modelo",
      "Usa sempre il pensiero che il modello supporta",
      "Use sempre o pensamento que o modelo suporta",
      "항상 모델이 지원하는 생각을 사용하십시오"
    ],
    "菜单": [
      "Le Menu",
      "Menú",
      "Menu",
      "Menu",
      "메뉴"
    ],
    "消息渠道": [
      "Canaux de messages",
      "Canales de mensajes",
      "Canali di messaggi",
      "Canais de mensagens",
      "메시지 채널"
    ],
    "定时任务": [
      "Tâches planifiées",
      "Tareas programadas",
      "Attività pianificate",
      "Tarefas agendadas",
      "예약된 작업"
    ],
    "编程 CLI": [
      "Codage de l'interface de ligne de commande",
      "CLI de codificación",
      "Codifica CLI",
      "Coding CLI",
      "코딩"
    ],
    "删除会话": [
      "Supprimer la conversation",
      "Eliminar conversación",
      "Elimina conversazione",
      "Excluir conversa",
      "대화 삭제"
    ],
    "显示文本框角色": [
      "Afficher le caractère d'entrée",
      "Mostrar carácter de entrada",
      "Mostra carattere di input",
      "Mostrar o carácter de entrada",
      "입력 문자 표시"
    ],
    "输入框里的小角色": [
      "Un petit caractère à l'intérieur de la zone de saisie",
      "Un carácter pequeño dentro del cuadro de entrada",
      "Un piccolo carattere all'interno della casella di input",
      "Um pequeno caractere dentro da caixa de entrada",
      "입력 상자 안의 작은 문자"
    ],
    "尚未选择模型": [
      "Aucun modèle sélectionné pour le moment",
      "Aún no se ha seleccionado ningún modelo",
      "Nessun modello ancora selezionato",
      "Ainda não foi seleccionado nenhum modelo",
      "아직 선택한 모델이 없습니다"
    ],
    "添加渠道": [
      "Ajouter une chaîne",
      "Añadir canal",
      "Aggiungi canale",
      "Adicionar canal",
      "채널 추가"
    ],
    "刷新": [
      "Rafraîchir",
      "Refrescar",
      "Aggiornare",
      "Atualizar",
      "새로 고침"
    ],
    "渠道会话": [
      "Canaliser les conversations",
      "Conversaciones de canal",
      "Conversazioni di canale",
      "Conversas do canal",
      "채널 대화"
    ],
    "新建任务": [
      "Nouvelle tâche",
      "Nueva tarea",
      "Nuova attività",
      "Nova tarefa",
      "새 작업"
    ],
    "尚未创建定时任务。": [
      "Pas encore de tâches planifiées.",
      "Aún no hay tareas programadas.",
      "Nessuna attività pianificata ancora.",
      "Ainda não há tarefas agendadas.",
      "아직 예약 된 작업이 없습니다."
    ],
    "本会话还没有子代理任务。": [
      "Pas encore de tâches de sous-agent dans cette conversation.",
      "Aún no hay tareas de subagente en esta conversación.",
      "Nessuna attività subagente in questa conversazione ancora.",
      "Não há tarefas subagentes nesta conversa ainda.",
      "이 대화에는 아직 하위 에이전트 작업이 없습니다."
    ],
    "保持简洁，能用一段说清楚的不要写三段，不堆砌小标题和列表。": [
      "Restez concis: un paragraphe si un seul suffit; ne remplissez pas de titres et de listes.",
      "Sea conciso: un párrafo si es suficiente; no rellene con encabezados y listas.",
      "Rimanere conciso: un paragrafo, se uno è sufficiente; non pad con intestazioni ed elenchi.",
      "Mantenha-se conciso: um parágrafo, se for suficiente; não Preencha com títulos e listas.",
      "간결한 체재:1 개의 절은 것개이 이젠 그만인 경우에;표제와 명부에 패드를 대지 말라."
    ],
    "关闭后文本框只显示输入文字": [
      "Lorsqu'elle est désactivée, la zone de saisie affiche uniquement votre texte",
      "Cuando está desactivado, el cuadro de entrada muestra solo su texto",
      "Quando è spento, la casella di input mostra solo il testo",
      "Quando desligado, a caixa de entrada mostra apenas o seu texto",
      "꺼져 있으면 입력 상자에 텍스트만 표시됩니다"
    ],
    "轻微起伏与眨眼，不做大幅动作": [
      "Un bob doux et un clignement des yeux; pas de grands mouvements",
      "Una sacudida suave y parpadeo; sin grandes movimientos",
      "Un dolce bob e blink; nessun grande movimento",
      "Um suave prumo e piscar; sem grandes movimentos",
      "부드러운 밥과 깜박임;큰 동작 없음"
    ],
    "PNG/JPG/WEBP/GIF，建议方形透明背景，3 MB 以内": [
      "PNG / JPG / WEBP/ GIF, carré avec un fond transparent recommandé, moins de 3 Mo",
      "PNG / JPG / WEBP / GIF, cuadrado con fondo transparente recomendado, menos de 3 MB",
      "PNG / JPG / WEBP / GIF, quadrato con sfondo trasparente consigliato, meno di 3 MB",
      "PNG / JPG / WEBP / GIF, quadrado com fundo transparente recomendado, menos de 3 MB",
      "3 메가바이트 미만,권장 투명 배경 광장"
    ],
    "显示为悬停提示，可留空": [
      "Affiché sous la forme d'une info-bulle de survol; peut être vide",
      "Se muestra como información sobre herramientas flotante; puede estar vacío",
      "Mostrato come suggerimento al passaggio del mouse; può essere vuoto",
      "Mostrado como uma dica de Ferramenta flutuante; pode estar vazio",
      "호버 툴팁으로 표시됨;비어 있을 수 있음"
    ],
    "每个聊天对象拥有独立会话与任务目录。默认只读；执行模式的操作在此审批。": [
      "Chaque pair de discussion conserve sa propre conversation et son propre dossier de tâches. Lecture seule par défaut; les actions en mode exécution sont approuvées ici.",
      "Cada compañero de chat mantiene su propia carpeta de conversaciones y tareas. De forma predeterminada, es de solo lectura; las acciones en modo de ejecución se aprueban aquí.",
      "Ogni peer di chat mantiene la propria cartella di conversazione e attività. Di sola lettura per impostazione predefinita; le azioni in modalità esecuzione sono approvate qui.",
      "Cada par de bate-papo mantém sua própria conversa e pasta de Tarefas. Somente leitura por padrão; as ações do modo de execução são aprovadas aqui.",
      "각 채팅 피어는 자체 대화 및 작업 폴더를 유지합니다. 기본적으로 읽기 전용이며 실행 모드 작업은 여기에서 승인됩니다."
    ],
    "尚未添加渠道。Telegram、Discord、Slack 可直接配置，其余平台使用桥接服务。": [
      "Pas encore de chaînes. Telegram, Discord et Slack peuvent être configurés directement; d'autres plateformes utilisent un service de pont.",
      "Aún no hay canales. Telegram, Discord y Slack se pueden configurar directamente; otras plataformas utilizan un servicio puente.",
      "Ancora nessun canale. Telegram, Discord e Slack possono essere configurati direttamente; altre piattaforme utilizzano un servizio bridge.",
      "Ainda não há canais. Telegram, Discord e Slack podem ser configurados diretamente; outras plataformas usam um serviço de Ponte.",
      "아직 채널이 없습니다. 텔레그램,디스코드 및 슬랙은 직접 구성 할 수 있습니다.다른 플랫폼은 브리지 서비스를 사용합니다."
    ],
    "按计划自动运行一次性任务。未响应的审批会在 10 分钟后自动拒绝；程序未运行时错过的触发会合并为一次补跑。": [
      "Exécute des tâches ponctuelles selon un calendrier. Les approbations sans réponse sont refusées après 10 minutes; les déclencheurs manqués pendant la fermeture de l'application sont fusionnés en une seule exécution de rattrapage.",
      "Ejecuta tareas únicas en un horario. Las aprobaciones sin respuesta se deniegan después de 10 minutos; los disparadores omitidos mientras se cerró la aplicación se fusionan en una ejecución de recuperación.",
      "Esegue attività one-shot su una pianificazione. Le approvazioni senza risposta vengono negate dopo 10 minuti; i trigger persi mentre l'app è stata chiusa vengono uniti in un'unica corsa di recupero.",
      "Executa tarefas de um tiro em uma programação. As aprovações sem resposta são negadas após 10 minutos; os gatilhos perdidos enquanto o aplicativo foi fechado são mesclados em uma execução de recuperação.",
      "일정에 따라 원샷 작업을 실행합니다. 응답되지 않은 승인은 10 분 후에 거부되며 앱이 닫히는 동안 누락된 트리거는 한 번의 캐치 업 실행으로 병합됩니다."
    ],
    "解压后需要 Node.js 20+": [
      "Nécessite un nœud.js 20 + après déballage",
      "Requiere Nodo.js 20 + después de desembalar",
      "Richiede Nodo.js 20 + dopo il disimballaggio",
      "Requer Nó.js 20 + após desembalagem",
      "노드가 필요합니다.포장 풀기 후 20+"
    ],
    "在项目目录的 CMD / PowerShell 中直接输入：": [
      "Tapez ceci dans CMD / PowerShell dans le dossier du projet:",
      "Escriba esto en CMD / PowerShell dentro de la carpeta del proyecto:",
      "Digitare questo in CMD / PowerShell all'interno della cartella del progetto:",
      "Digite isso em CMD / PowerShell dentro da pasta do projeto:",
      "프로젝트 폴더 안에 이 파일을 입력합니다:"
    ],
    "指定项目与协作目录：": [
      "Spécifiez le projet et les dossiers supplémentaires:",
      "Especifique el proyecto y las carpetas adicionales:",
      "Specificare il progetto e le cartelle aggiuntive:",
      "Especifique o projeto e as pastas adicionais:",
      "프로젝트 및 추가 폴더 지정:"
    ],
    "交互命令：/cd <路径> · /add-dir <路径> · /dirs": [
      "Commandes interactives: / cd < chemin > · / add-dir <chemin > · / dirs",
      "Comandos interactivos: / cd < ruta> · / add-dir < ruta> · / dirs",
      "Comandi interattivi: / cd < path> * / add-dir < path> · / dirs",
      "Comandos interactivos: / cd <path> * / add-dir < path> · /dirs",
      "이 명령을 실행하려면 다음 명령을 실행해야 합니다."
    ],
    "关闭启动动画：": [
      "Désactiver l'animation de démarrage:",
      "Deshabilitar la animación de inicio:",
      "Disabilita l'animazione di avvio:",
      "Desativar a animação de arranque:",
      "시작 애니메이션 비활성화:"
    ],
    "通过 AELUNAE_API_KEY 或提供商标准环境变量配置密钥。四种接口格式沿用主页；CLI 默认逐项审批，--plan 为只读，--approval auto 允许命令执行。CLI 会话与桌面会话分别保存。": [
      "Définissez la clé via AELUNAE_API_KEY ou les variables d'environnement standard du fournisseur. Les quatre formats d'API correspondent à l'application de bureau; la CLI demande par action par défaut, --plan est en lecture seule et --approval auto permet l'exécution des commandes. Les conversations CLI et desktop sont stockées séparément.",
      "Establezca la clave a través de AELUNAE_API_KEY o las variables de entorno estándar del proveedor. Los cuatro formatos de API coinciden con la aplicación de escritorio; la CLI solicita por acción de forma predeterminada, --plan es de solo lectura y approval approval auto permite la ejecución de comandos. Las conversaciones de CLI y de escritorio se almacenan por separado.",
      "Imposta la chiave tramite AELUNAE_API_KEY o le variabili d'ambiente standard del provider. I quattro formati API corrispondono all'app desktop; la CLI chiede per azione per impostazione predefinita, plan plan è di sola lettura e approval approval auto consente l'esecuzione dei comandi. Le conversazioni CLI e desktop vengono archiviate separatamente.",
      "Defina a chave via AELUNAE_API_KEY ou as variáveis de ambiente padrão do provedor. Os quatro formatos de API correspondem ao aplicativo de desktop; a CLI solicita por ação por padrão, --plan é somente leitura e --approval auto permite a execução do comando. As conversas CLI e desktop são armazenadas separadamente.",
      "공급자의 표준 환경 변수 또는 공급자의 표준 환경 변수를 통해 키를 설정합니다. 기본적으로 작업당 요청,--계획은 읽기 전용이고--승인 자동은 명령 실행을 허용합니다. 데스크톱 대화는 별도로 저장됩니다."
    ],
    "下载 CLI 安装包": [
      "Télécharger le package CLI",
      "Descargue el paquete CLI",
      "Scarica il pacchetto CLI",
      "Transferir o pacote CLI",
      "패키지 다운로드"
    ],
    "独立的编程 CLI。与桌面端共用执行核心，在终端里读取项目、修改代码、运行验证并恢复会话。": [
      "Une interface de ligne de commande de codage autonome partageant le cœur d'exécution du bureau: lire des projets, modifier du code, exécuter des vérifications et reprendre des conversations à partir d'un terminal.",
      "Una CLI de codificación independiente que comparte el núcleo de ejecución del escritorio: lea proyectos, edite código, ejecute comprobaciones y reanude conversaciones desde una terminal.",
      "Una CLI di codifica standalone che condivide il core di esecuzione del desktop: leggi i progetti, modifica il codice, esegui controlli e riprendi le conversazioni da un terminale.",
      "Uma CLI de codificação autónoma que partilha o núcleo de execução do ambiente de trabalho: ler projectos, editar código, executar verificações e retomar conversas a partir de um terminal.",
      "데스크톱 실행 코어를 공유하는 독립형 코딩:프로젝트 읽기,코드 편집,검사 실행 및 터미널에서 대화 재개."
    ],
    "摘要": [
      "Résumé",
      "Resumen",
      "Sintesi",
      "Resumo",
      "요약"
    ],
    "环境": [
      "Environnement",
      "Medio Ambiente",
      "Ambiente",
      "Ambiente",
      "환경"
    ],
    "上下文": [
      "Contexte",
      "Contexto",
      "Contesto",
      "Contexto",
      "컨텍스트"
    ],
    "更改": [
      "Changements",
      "Cambios",
      "Cambiare",
      "Alterações",
      "변경"
    ],
    "项目": [
      "Projet",
      "Proyecto",
      "Progetto",
      "Projecto",
      "프로젝트"
    ],
    "自定义": [
      "Personnaliser",
      "Personalizar",
      "Personalizzare",
      "Personalizar",
      "사용자 정의"
    ],
    "更多": [
      "Plus",
      "Más",
      "Piu",
      "Mais",
      "더 보기"
    ],
    "收起摘要": [
      "Réduire le résumé",
      "Resumen de colapso",
      "Riepilogo Collapse",
      "Resumo do colapso",
      "축소 요약"
    ],
    "未绑定": [
      "Non Consolidé",
      "Sin Consolidar",
      "Non legato",
      "Não consolidado",
      "약속 안함"
    ],
    "等待首次请求": [
      "En attente de la première demande",
      "Esperando la primera solicitud",
      "In attesa della prima richiesta",
      "Aguardando o primeiro pedido",
      "첫 번째 요청을 기다리는 중"
    ],
    "本次会话还没有文件更改": [
      "Aucun fichier n'a encore été modifié dans cette session",
      "Aún no hay cambios de archivo en esta sesión",
      "Nessun cambiamento di file in questa sessione",
      "Nenhuma alteração de arquivo nesta sessão ainda",
      "이 세션에서 아직 파일 변경 없음"
    ],
    "AI 正在执行": [
      "L'IA fonctionne",
      "La IA está funcionando",
      "AI sta funzionando",
      "A IA está a funcionar",
      "인공 지능은 작동"
    ],
    "第 {0} 轮": [
      "Rond {0}",
      "Ronda {0}",
      "Giro {0}",
      "Ronda {0}",
      "라운드 {0}"
    ],
    "再显示 {0} 个文件": [
      "Afficher {0} plus de fichiers",
      "Mostrar {0} más archivos",
      "Mostra {0} altri file",
      "Mostrar {0} mais ficheiros",
      "{0} 파일 더 보기"
    ],
    "在 {0} 中打开": [
      "Ouvert en {0}",
      "Abierto en {0}",
      "Aperto in {0}",
      "Aberto em {0}",
      "오픈 {0}"
    ],
    "将删除“{0}”及其 {1} 个模型，之后可重新添加。": [
      "Supprimer \"{0}\" et ses modèles {1}. Vous pourrez les ajouter à nouveau plus tard.",
      "Suprímase \"{0}\" y sus modelos {1}. Puede volver a agregarlos más tarde.",
      "Elimina \"{0}\" e i suoi modelli {1}. Puoi aggiungerli di nuovo in seguito.",
      "Suprimir \"{0}\" e os seus modelos {1}. Você pode adicioná-los novamente mais tarde.",
      "\"{0}\"및 {1} 모델을 삭제하십시오. 나중에 다시 추가 할 수 있습니다."
    ],
    "将删除“{0}”的配置。": [
      "Supprimez la configuration de \"{0}\".",
      "Elimine la configuración de \"{0}\".",
      "Eliminare la configurazione per \"{0}\".",
      "Eliminar a configuração para \"{0}\".",
      "\"{0}\"에 대한 구성을 삭제하십시오."
    ],
    "“{0}”删除后无法恢复。": [
      "\"{0}\" ne peut pas être restauré après la suppression.",
      "\"{0}\" no se puede restaurar después de la eliminación.",
      "\"{0}\" non può essere ripristinato dopo l'eliminazione.",
      "\"{0}\" não pode ser restaurado após a eliminação.",
      "\"{0}\"는 삭제 후 복원 할 수 없습니다."
    ],
    "将删除“{0}”。": [
      "Supprimer \"{0}\".",
      "Suprímase \"{0}\".",
      "Elimina \"{0}\".",
      "Apagar \"{0}\".",
      "삭제\"{0}\"."
    ],
    "{0} 的更多操作": [
      "Plus d'actions pour {0}",
      "Más acciones para {0}",
      "Altre previsioni per {0}",
      "Mais acções para {0}",
      "{0} 에 대한 추가 작업"
    ],
    "主题颜色 {0}": [
      "Couleur d'accent {0}",
      "Color de acento {0}",
      "Colore accento {0}",
      "Cor de destaque {0}",
      "악센트 색상 {0}"
    ],
    "{0} 项": [
      "{0} articles",
      "{0} artículos",
      "{0} articoli",
      "{0} artigos",
      "{0} 항목"
    ],
    "{0} / {1} 项": [
      "{0} / {1} articles",
      "{0} / {1} artículos",
      "{0} / {1} articoli",
      "{0}/{1} artigos",
      "{0}/{1} 항목"
    ],
    "{0} 模型": [
      "{0} modèles",
      "{0} modelos",
      "{0} modelli",
      "{0} modelos",
      "{0} 모델"
    ],
    "添加 {0} 模型": [
      "Ajouter le modèle {0}",
      "Añadir modelo {0}",
      "Aggiungi {0} modello",
      "Adicionar {0} modelo",
      "추가 {0} 모델"
    ],
    "编辑 {0} 模型": [
      "Modifier le modèle {0}",
      "Editar modelo {0}",
      "Modifica {0} modello",
      "Editar {0} modelo",
      "편집 {0} 모델"
    ],
    "版本 {0}": [
      "Version {0}",
      "Versión {0}",
      "Versione {0}",
      "Versão {0}",
      "버전 {0}"
    ],
    "{0} 分 {1} 秒": [
      "{0} minutes {1} secondes",
      "{0} min {1} s",
      "{0} min {1} s",
      "{0} min {1} s",
      "{0} 분 {1} 초"
    ],
    "{0} 秒": [
      "{0} s",
      "{0} s",
      "{0} s",
      "{0} s",
      "{0} 초"
    ],
    "上下文约 {0} / {1} tokens": [
      "Contexte approx. {0} / {1} jetons",
      "Contexto aprox. {0} / {1} fichas",
      "Contesto ca. {0} / {1} gettoni",
      "Contexto aprox. {0}/{1} fichas",
      "컨텍스트 약. {0}/{1} 토큰"
    ],
    "输入 {0} · 输出 {1} tokens · {2} tokens/s": [
      "Entrée {0} · Sortie {1} jetons · {2} jetons / s",
      "Entrada {0} * Salida {1} tokens · {2} tokens / s",
      "Ingresso {0} * Uscita {1} gettoni * {2} gettoni/s",
      "Entrada {0} · saída {1} fichas * {2} fichas/s",
      "입력 {0}*출력 {1} 토큰*{2} 토큰/초"
    ],
    "启动脚本已退出 ({0})": [
      "Script de démarrage terminé ({0})",
      "Script de inicio cerrado ({0})",
      "Script di avvio chiuso ({0})",
      "Script de arranque encerrado ({0})",
      "시작 스크립트 종료({0})"
    ],
    "保存失败：{0}": [
      "La sauvegarde a échoué: {0}",
      "Guardado fallido: {0}",
      "Salvataggio non riuscito: {0}",
      "Falha na gravação: {0}",
      "저장 실패:{0}"
    ],
    "复制失败：{0}": [
      "Échec de la copie: {0}",
      "Error de copia: {0}",
      "Copia non riuscita: {0}",
      "Falha na cópia: {0}",
      "복사 실패:{0}"
    ],
    "打开链接失败：{0}": [
      "Impossible d'ouvrir le lien: {0}",
      "No se pudo abrir el enlace: {0}",
      "Impossibile aprire il collegamento: {0}",
      "Não foi possível abrir o link: {0}",
      "링크를 열 수 없습니다: {0}"
    ],
    "请先指定 {0} 模型": [
      "Sélectionnez d'abord un modèle {0}",
      "Seleccione primero un modelo {0}",
      "Seleziona prima un modello {0}",
      "Selecione primeiro um modelo {0}",
      "먼저 {0} 모델을 선택하세요"
    ],
    "模型服务返回 HTTP {0}，请检查 API Key": [
      "Le service de modèle a renvoyé HTTP {0}; vérifiez la clé API",
      "El servicio de modelo devolvió HTTP {0}; verifique la clave API",
      "Servizio modello restituito HTTP {0}; controllare la chiave API",
      "O serviço de modelo retornou HTTP {0}; verifique a chave da API",
      "모델 서비스가 HTTP {0}을 반환했습니다. API 키를 확인하세요"
    ],
    "模型服务返回 HTTP {0}，请检查 Base URL 和模型 ID": [
      "Le service de modèle a renvoyé HTTP {0}; vérifiez l'URL de base et l'ID du modèle",
      "El servicio de modelo devolvió HTTP {0}; verifique la URL base y el ID del modelo",
      "Il servizio modello ha restituito HTTP {0}; controlla l'URL di base e l'ID del modello",
      "O serviço de modelo retornou HTTP {0}; verifique o URL Base e o ID do modelo",
      "모델 서비스가 HTTP {0}을 반환했습니다. Base URL과 모델 ID를 확인하세요"
    ],
    "模型服务返回 HTTP {0}": [
      "Service de modèle renvoyé HTTP {0}",
      "Servicio de modelo devuelto HTTP {0}",
      "Modello servizio restituito HTTP {0}",
      "Serviço de modelo devolvido HTTP {0}",
      "모델 서비스가 HTTP {0}을 반환했습니다"
    ],
    "已保存到 {0}": [
      "Enregistré au {0}",
      "Guardado en {0}",
      "Salvato a {0}",
      "Salvo em {0}",
      "{0}에 저장했습니다"
    ],
    "审批 · {0}": [
      "Homologation · {0}",
      "Homologación * {0}",
      "Omologazione * {0}",
      "Homologação · {0}",
      "승인 · {0}"
    ],
    "审批设置：{0}": [
      "Paramètres d'approbation: {0}",
      "Configuración de aprobación: {0}",
      "Impostazioni di approvazione: {0}",
      "Configurações de aprovação: {0}",
      "승인 설정: {0}"
    ],
    "语言：{0}": [
      "Langue: {0}",
      "Idioma: {0}",
      "Lingua: {0}",
      "Língua: {0}",
      "언어: {0}"
    ],
    "子代理执行中 · {0}": [
      "Sous-agents en cours d'exécution · {0}",
      "Subagentes en ejecución * {0}",
      "Subagenti in esecuzione * {0}",
      "Subagentes em execução * {0}",
      "하위 에이전트 실행 중 · {0}"
    ],
    "定时任务：{0}": [
      "Tâche planifiée: {0}",
      "Tarea programada: {0}",
      "Attività pianificata: {0}",
      "Tarefa agendada: {0}",
      "예약 작업: {0}"
    ],
    "子代理已完成 · {0}": [
      "Sous-agents terminés · {0}",
      "Subagentes terminados · {0}",
      "Subagenti finiti * {0}",
      "Subagentes terminados * {0}",
      "하위 에이전트 완료 · {0}"
    ],
    "定时任务已完成：{0}": [
      "Tâche planifiée terminée: {0}",
      "Tarea programada finalizada: {0}",
      "Attività pianificata terminata: {0}",
      "Tarefa agendada concluída: {0}",
      "예약 작업 완료: {0}"
    ],
    "{0} 个步骤": [
      "{0} étapes",
      "{0} pasos",
      "{0} passi",
      "{0} passos",
      "{0}단계"
    ],
    "{0} 个文件": [
      "{0} fichiers",
      "{0} archivos",
      "{0} file",
      "{0} ficheiros",
      "파일 {0}개"
    ],
    "展开 {0}": [
      "Développer {0}",
      "Expandir {0}",
      "Espandi {0}",
      "Expandir {0}",
      "{0} 펼치기"
    ],
    "收起": [
      "Effondrement",
      "Colapso",
      "Crollo",
      "Colapso",
      "접기"
    ],
    "关于 Aelunae": [
      "À propos d'Aelunae",
      "Acerca de Aelunae",
      "Informazioni su Aelunae",
      "Sobre Aelunae",
      "Aelunae 소개"
    ],
    "登录系统后如何启动 Aelunae": [
      "Comment Aelunae commence après votre connexion",
      "Cómo comienza Aelunae después de iniciar sesión",
      "Come Aelunae inizia dopo l'accesso",
      "Como o Aelunae começa depois de iniciar sessão",
      "로그인 후 Aelunae가 시작하는 방법"
    ],
    "打开 Aelunae": [
      "Ouvrir Aelunae",
      "Abrir Aelunae",
      "Apri Aelunae",
      "Open Aelunae",
      "오픈 Aelunae"
    ],
    "打开 Computer Use 设置": [
      "Ouvrir les paramètres d'utilisation de l'ordinateur",
      "Abra la Configuración de Uso de la computadora",
      "Apri le impostazioni di utilizzo del computer",
      "Abrir as definições de Utilização do computador",
      "컴퓨터 사용 설정 열기"
    ],
    "Computer Use 自动审批": [
      "Approbation Automatique De L'Utilisation De l'Ordinateur",
      "Aprobación automática del Uso de la Computadora",
      "Auto-approvare l'uso del computer",
      "Aprovação automática da utilização do computador",
      "컴퓨터 사용 자동 승인"
    ],
    "扩展能力、Computer Use 与 MCP 服务": [
      "Extensions, Utilisation de l'ordinateur et serveurs MCP",
      "Extensiones, Uso del Ordenador y servidores MCP",
      "Estensioni, uso del computer e server MCP",
      "Extensões, utilização de computadores e servidores MCP",
      "확장 프로그램,컴퓨터 사용 및 서버"
    ],
    "登录 Windows 后自动运行 Aelunae": [
      "Démarrez Aelunae après vous être connecté à Windows",
      "Inicie Aelunae después de iniciar sesión en Windows",
      "Avviare Aelunae dopo aver effettuato l'accesso a Windows",
      "Inicie o Aelunae depois de iniciar sessão no Windows",
      "로그인한 후 시작"
    ],
    "Aelunae（水委一，Alpha Eridani）是波江座最亮的星，也是已知自转最快的恒星之一：约 250 km/s 的自转把它压成明显的扁球，并甩出一圈高温赤道盘。侧栏的标志就是按这个形状画的。": [
      "Aelunae (Alpha Eridani) est l'étoile la plus brillante d'Eridanus et l'une des plus rapides connues: une rotation à environ 250 km/s l'aplatit en un sphéroïde marqué et projette un disque équatorial chaud. La marque de la barre latérale est dessinée sur cette forme.",
      "Aelunae (Alpha Eridani) es la estrella más brillante de Eridanus y una de las que gira más rápido que se conocen: la rotación a unos 250 km / s la aplana en un esferoide marcado y arroja un disco ecuatorial caliente. La marca de la barra lateral se dibuja con esa forma.",
      "Aelunae (Alpha Eridani) è la stella più luminosa di Eridanus e una delle più veloci a girare conosciute: la rotazione a circa 250 km/s la appiattisce in uno sferoide marcato e getta fuori un disco equatoriale caldo. Il marchio della barra laterale è disegnato a quella forma.",
      "Aelunae (Alpha Eridani) é a estrela mais brilhante de Eridanus e uma das de rotação mais rápida conhecida: a rotação a cerca de 250 km/s achata-a num esferóide marcado e lança um disco equatorial quente. A marca da barra lateral é desenhada para essa forma.",
      "Aelunae(알파 에리다니)는 에리다누스 에서 가장 밝은 별 이며,알려진 것 중 가장 빠르게 회전하는 별 중 하나 이다.약 250 킬로미터/초 의 회전 은 그 별 을 뚜렷 한 구형 으로 평평 하게 하고 뜨거운 적도 원반 을 던진다. 사이드바 마크가 그 모양으로 그려집니다."
    ],
    "接续阈值": [
      "Seuil de continuation",
      "Umbral de continuación",
      "Soglia di continuazione",
      "Limiar de continuação",
      "연속 임계값"
    ],
    "通过 AELUNAE_API_KEY 或提供商标准环境变量配置密钥。四种接口格式沿用主页；CLI 默认逐项审批，--plan 为只读，--approval auto 允许命令执行。CLI 会话与桌面会话分别保存。": [
      "Définissez la clé via AELUNAE_API_KEY ou les variables d'environnement standard du fournisseur. Les quatre formats d'API correspondent à l'application de bureau; la CLI demande par action par défaut, --plan est en lecture seule et --approval auto permet l'exécution des commandes. Les conversations CLI et desktop sont stockées séparément.",
      "Establezca la clave a través de AELUNAE_API_KEY o las variables de entorno estándar del proveedor. Los cuatro formatos de API coinciden con la aplicación de escritorio; la CLI solicita por acción de forma predeterminada, --plan es de solo lectura y approval approval auto permite la ejecución de comandos. Las conversaciones de CLI y de escritorio se almacenan por separado.",
      "Imposta la chiave tramite AELUNAE_API_KEY o le variabili d'ambiente standard del provider. I quattro formati API corrispondono all'app desktop; la CLI chiede per azione per impostazione predefinita, plan plan è di sola lettura e approval approval auto consente l'esecuzione dei comandi. Le conversazioni CLI e desktop vengono archiviate separatamente.",
      "Defina a chave via AELUNAE_API_KEY ou as variáveis de ambiente padrão do provedor. Os quatro formatos de API correspondem ao aplicativo de desktop; a CLI solicita por ação por padrão, --plan é somente leitura e --approval auto permite a execução do comando. As conversas CLI e desktop são armazenadas separadamente.",
      "공급자의 표준 환경 변수 또는 공급자의 표준 환경 변수를 통해 키를 설정합니다. 기본적으로 작업당 요청,--계획은 읽기 전용이고--승인 자동은 명령 실행을 허용합니다. 데스크톱 대화는 별도로 저장됩니다."
    ],
    "当前会话中的子代理任务。多个子代理并行时，各自的进度与结果在正文里折叠，可在这里集中查看。设置中可配置角色、模型与并行数。": [
      "Tâches de sous-agent dans cette conversation. Lorsque plusieurs fonctionnent en parallèle, chacun conserve sa progression et son résultat dans la transcription et est répertorié ici. Les rôles, les modèles et la simultanéité sont configurés dans les paramètres.",
      "Tareas de subagente en esta conversación. Cuando varios se ejecutan en paralelo, cada uno mantiene su progreso y resultado plegado en la transcripción y se enumera aquí. Los roles, los modelos y la concurrencia se configuran en Configuración.",
      "Attività secondarie in questa conversazione. Quando diversi vengono eseguiti in parallelo, ognuno mantiene i suoi progressi e risultati piegati nella trascrizione ed è elencato qui. Ruoli, modelli e concorrenza sono configurati in Impostazioni.",
      "Tarefas do subagente nesta conversa. Quando vários são executados em paralelo, cada um mantém o seu progresso e resultado dobrado na transcrição e está listado aqui. Funções, modelos e simultaneidade são configurados em Configurações.",
      "이 대화에서 하위 에이전트 작업. 여러 개 가 병렬로 실행 될 때,각 개 는 진행 상황 과 결과 를 기록 에 접어 두어 여기 에 나열 합니다. 역할,모델 및 동시성은 설정에서 구성됩니다."
    ]
  }
};
if (typeof module !== 'undefined' && module.exports) module.exports = catalogue; else globalThis.aelunaeTranslations = catalogue;
