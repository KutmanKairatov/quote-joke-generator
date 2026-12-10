# Random Quote and Joke Generator with API

Сайт со случайными цитатами и шутками. Цитаты берутся из dummyjson.com, шутки — из JokeAPI. Работает без сборки и без ключей.

## Возможности

- Две вкладки: «Цитаты» и «Шутки».
- Цитаты: цитата дня, выбор категории, поиск по цитатам, избранное.
- Шутки: выбор категории (Programming, Misc, Pun), для двухчастных шуток кнопка «Показать ответ».
- Безопасный режим: шутки 18+ и неприемлемые темы отфильтрованы.
- Копирование текста; для цитат есть кнопка «Поделиться».
- Избранные цитаты и шутки сохраняются в `localStorage`, их можно удалить.
- Сообщения об ошибках (нет интернета, API не отвечает), после ошибки можно попробовать снова.
- Подходит для телефона и компьютера.

## Ссылки

- Website: https://kutmankairatov.github.io/quote-joke-generator/
- Figma: https://www.figma.com/design/iHfkS251N3xVpQslGqXeXN/Quote-and-Joke-Generator
- Figma (prototype): https://www.figma.com/proto/iHfkS251N3xVpQslGqXeXN/Quote-and-Joke-Generator
- Presentation: https://kutmankairatov.github.io/quote-joke-generator/presentation.pdf

## QR-коды

| Сайт | Макет Figma | Презентация |
|:---:|:---:|:---:|
| <img src="qr-site.png" width="200" alt="QR сайт"> | <img src="qr-figma.png" width="200" alt="QR Figma"> | <img src="qr-presentation.png" width="200" alt="QR презентация"> |

## Автор

Кайратов Кутман, группа SCA-25A.

## Технологии

HTML, CSS, JavaScript (без фреймворков), dummyjson.com API, JokeAPI, GitHub Pages.

## Файлы

- `index.html` — структура страницы (две вкладки);
- `normalize.css` — сброс стилей браузера;
- `style.css` — оформление;
- `script.js` — запросы к двум API, вкладки, избранное, копирование;
- `.github/workflows/static.yml` — публикация на GitHub Pages.

## Как работает

1. `switchTab()` переключает вкладки «Цитаты» и «Шутки».
2. Цитата: запрос к `dummyjson.com/quotes/random`, ответ показывается на экране.
3. Шутка: `loadJoke()` запрашивает JokeAPI с фильтром `safe-mode`.
4. Если `type` равен `twopart`, `showJoke()` показывает вопрос и прячет ответ до нажатия кнопки; если `single`, показывает целую шутку.
5. Избранное хранится в `localStorage` (`renderJokeFavs()` рисует список).

## Внешние API

- `GET https://dummyjson.com/quotes/random` — случайная цитата (ключ не нужен)
- `GET https://v2.jokeapi.dev/joke/Programming?safe-mode&type=single,twopart` — шутка (ключ не нужен)

## Установка

```bash
git clone https://github.com/KutmanKairatov/quote-joke-generator.git
cd quote-joke-generator
```

Без Git: на странице репозитория нажмите **Code → Download ZIP** и распакуйте архив.

## Запуск

Откройте `index.html` в браузере или запустите локальный сервер (нужен Python):

```bash
python -m http.server 8000
```

Затем откройте `http://localhost:8000`.

## Как пользоваться

1. Во вкладке «Цитаты» нажмите кнопку новой цитаты, ищите по тексту или добавляйте в избранное.
2. Во вкладке «Шутки» выберите категорию и нажмите «Новая шутка».
3. Для шутки из двух частей нажмите «Показать ответ».
4. Копируйте или сохраняйте понравившееся в избранное.

## Публикация

При каждом изменении ветки `main` GitHub Actions заново публикует сайт на GitHub Pages.
