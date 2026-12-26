# Практичні завдання курсу «The Complete Web Development Bootcamp»

Курс: https://www.udemy.com/course/the-complete-web-development-bootcamp/

Основні теми:

- **Фронтенд:** HTML, CSS, Bootstrap, JavaScript, jQuery, React.
- **Бекенд:** Node.js, Express, EJS, робота з API.
- **Бази даних:** SQL, PostgreSQL.
- **Додатково:** основи Web3.

Роботи згруповано за розділами курсу: `section_XX` – розділ, `lesson_YY` – лекція, `project_YY` – проєкт.

## Проєкти

### Проєкт 31. Онлайн-резюме

Сайт-резюме з трьох пов'язаних між собою сторінок. На головній зібрано фото, короткий опис, освіту, досвід роботи, навички, сертифікат і мови. Захоплення та контакти винесено на окремі сторінки. Оформлення задає спільний файл стилів, сторінки адаптовано до екрана телефона.

Технології: HTML, CSS.

Папка: [`section_04/project_31`](section_04/project_31)  
Сторінка: <https://a-fedorenko.github.io/web-development-bootcamp/section_04/project_31/>

# Практичні завдання курсу «The Complete Web Development Bootcamp»

Курс: https://www.udemy.com/course/the-complete-web-development-bootcamp/

Основні теми:

- **Фронтенд:** HTML, CSS, Bootstrap, JavaScript, jQuery, React.
- **Бекенд:** Node.js, Express, EJS, робота з API.
- **Бази даних:** SQL, PostgreSQL.
- **Додатково:** основи Web3.

Роботи згруповано за розділами курсу: `section_XX` – розділ, `lesson_YY` – лекція, `project_YY` – проєкт.

## Проєкти

### Проєкт 31. Онлайн-резюме

Сайт-резюме з трьох пов'язаних між собою сторінок. На головній зібрано фото, короткий опис, освіту, досвід роботи, навички, сертифікат і мови. Захоплення та контакти винесено на окремі сторінки. Оформлення задає спільний файл стилів, сторінки адаптовано до екрана телефона.

Технології: HTML, CSS.

Папка: [`section_04/project_31`](section_04/project_31)  
Сторінка: <https://a-fedorenko.github.io/web-development-bootcamp/section_04/project_31/>

### Проєкт 74. Персональний сайт

Моя сторінка-візитівка: усе розміщено на одній сторінці. На ній є фото з коротким вступом, розповідь про себе, навички, мови, освіта і контакти. Верстка підлаштовується під ширину екрана, від телефона до комп'ютера.

Технології: HTML, CSS.

Папка: [`section_13`](section_13)  
Сторінка: <https://a-fedorenko.github.io/web-development-bootcamp/section_13/>

### Проєкт 215. Блог
 
Вебзастосунок для ведення блогу. У ньому можна переглядати дописи, створювати нові, редагувати і видаляти їх. Сервер перевіряє, що заголовок і текст заповнені та не надто довгі. Бази даних немає: дописи зберігаються в пам'яті сервера і зникають після його перезапуску.
 
Технології: Node.js, Express, EJS, CSS.
 
Папка: [`section_26/blog-project`](section_26/blog-project)
 
Запуск (потрібен Node.js):
 
```bash
cd section_26/blog-project
npm install
npm start
```
 
### Проєкт 233. Сайт з публічним API
 
Сайт Joke Journal показує випадковий жарт із вибраної категорії. Сервер надсилає запит до публічного [JokeAPI](https://v2.jokeapi.dev/) через Axios і виводить відповідь на сторінці. Якщо API недоступний, користувач бачить повідомлення про помилку. Ключ API не потрібен, але потрібне підключення до інтернету.
 
Технології: Node.js, Express, Axios, EJS, CSS.
 
Папка: [`section_29/joke-api-project`](section_29/joke-api-project)
 
Запуск (потрібен Node.js):
 
```bash
cd section_29/joke-api-project
npm install
npm start
```
 
### Проєкт 265. Нотатки до прочитаних книг
 
Щоденник прочитаних книг. Для кожної книги зберігаються назва, автор, оцінка від 1 до 5, дата прочитання і нотатки. Записи можна додавати, редагувати, видаляти і сортувати за датою, оцінкою або назвою. Дані лежать у PostgreSQL, а обкладинки застосунок шукає через Open Library API.
 
Технології: Node.js, Express, PostgreSQL, Axios, EJS, CSS.
 
Папка: [`section_34/book-notes-project`](section_34/book-notes-project)
 
Запуск (потрібні Node.js і запущений PostgreSQL). Команди наведено для термінала macOS або Linux:
 
```bash
cd section_34/book-notes-project
 
# створити базу даних і таблицю
createdb book_notes
psql -d book_notes -f db/schema.sql
 
# вказати підключення до бази
export DATABASE_URL="postgresql://$USER@localhost:5432/book_notes"
 
npm install
npm start
```
 
Якщо PostgreSQL вимагає інший логін або пароль, рядок підключення має такий вигляд: `postgresql://логін:пароль@localhost:5432/book_notes`.
