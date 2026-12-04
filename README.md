# DistroFit

DistroFit is a web app for finding and comparing Linux distributions based on your hardware and experience. Users can browse the catalog and create, edit, delete, and reply to discussion posts.

Built by Surafel Muluneh with Node.js, Express, MySQL, HTML, CSS, and JavaScript.

## Run locally

You’ll need Node.js 18 or newer and a running local MySQL or MariaDB server.

From the project folder, create the database and start the app.

```bash
mysql -u root -p < setup.sql
npm ci
npm start
```

If you use MariaDB, you can run `mariadb -u root -p < setup.sql` for the first command.

Open [http://localhost:3000](http://localhost:3000). The first account you register becomes the admin. To try an existing demo account, sign in with `maya_chen` and password `demo1234`.