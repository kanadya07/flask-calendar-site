# Flask сайт с регистрацией, входом и календарём

## Что умеет

- регистрация по логину и паролю;
- вход по логину и паролю;
- хранение пользователей в SQLite;
- после входа открывается страница с анимацией и календарём;
- есть красивый календарь;
- можно выбирать день и сохранять заметки;
- проект подготовлен к деплою в интернет;
- добавлены файлы для деплоя на российский хостинг Timeweb.

## Как запустить

```bash
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python3 app.py
```

После запуска открой в браузере:

```text
http://127.0.0.1:5000
```

Если хочешь открыть сайт с другого телефона или компьютера в той же сети, используй IP этого компьютера:

```text
http://IP_ТВОЕГО_КОМПЬЮТЕРА:5000
```

Чтобы сайт был доступен вообще всем через интернет, его нужно выложить на сервер или хостинг. Этот проект уже подготовлен для такого запуска, но сам интернет-доступ появляется только после деплоя.

## Где лучше размещать для России

Если нужен доступ из России без ставки на VPN, лучше брать российский хостинг.

По официальным материалам Timeweb:

- у них есть обычный Python-хостинг с поддержкой Flask, SSL и `.RU/.РФ` доменов: https://timeweb.com/ru/services/hosting/python/
- у них есть отдельная инструкция по Flask на виртуальном хостинге: https://timeweb.com/ru/docs/virtualnyj-hosting/prilozheniya-i-frejmvorki/flask/
- у них есть App Platform для деплоя из Git-репозитория: https://timeweb.cloud/tutorials/cloud/razvertyvanie-proekta-python-flask

Для этого проекта я бы выбрал `Timeweb обычный Python-хостинг`, потому что здесь используется `SQLite`, а для такого маленького сайта это проще и понятнее.

## Что уже подготовлено под Timeweb

- [wsgi.py](/Users/nadyakarklina/Desktop/Обучайка/wsgi.py) — WSGI-точка входа;
- [deploy/timeweb/index.wsgi.example](/Users/nadyakarklina/Desktop/Обучайка/deploy/timeweb/index.wsgi.example) — пример файла запуска для Timeweb;
- [deploy/timeweb/.htaccess.example](/Users/nadyakarklina/Desktop/Обучайка/deploy/timeweb/.htaccess.example) — пример `.htaccess`;
- в [app.py](/Users/nadyakarklina/Desktop/Обучайка/app.py) добавлен `DATABASE_PATH`, чтобы базу можно было положить в нужную папку на хостинге.

## Как выложить на Timeweb

1. Зарегистрируй аккаунт на Timeweb.
2. Выбери хостинг с поддержкой Python.
3. Залей файлы проекта в каталог сайта.
4. Создай виртуальное окружение Python в панели Timeweb.
5. Установи зависимости из `requirements.txt`.
6. Настрой `index.wsgi` и `.htaccess` по примерам из папки `deploy/timeweb/`.
7. Укажи свой `SECRET_KEY`.
8. Открой домен сайта.

## Ограничение

Я не могу завершить сам деплой на Timeweb без аккаунта Timeweb, потому что там нужен вход, оформление услуги и доступ в панель хостинга.

## Файл проекта

- `app.py` - основной сервер Flask
- `templates/` - HTML-шаблоны
- `static/` - стили и JavaScript
- `render.yaml` - конфиг деплоя на Render
- `Procfile` - команда запуска через Gunicorn
- `deploy/timeweb/` - шаблоны файлов для деплоя на Timeweb
