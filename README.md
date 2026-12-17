# MotoTrack – Smart Motorcycle Spare Parts Management System

MotoTrack is a responsive, browser-based inventory and sales management application designed for a motorcycle spare parts shop. It is built with HTML, CSS and vanilla JavaScript.

## Features

- Dashboard with product, inventory value, sales and low-stock summaries
- Inventory CRUD: add, edit and delete products
- Product search and category/stock filters
- Unique SKU validation
- Low-stock and out-of-stock indicators
- Sales recording with automatic stock deduction
- Sales history and revenue summary
- Reports with category breakdown and inventory health
- Export inventory to CSV
- Responsive layout for desktop, tablet and mobile
- Browser localStorage persistence

## Technologies

- HTML5
- CSS3
- JavaScript (ES6+)
- Browser Local Storage
- Google Fonts (DM Sans)

## Run locally

1. Download or clone this repository.
2. Open the `MotoTrack` folder in Visual Studio Code.
3. Open `index.html` in a browser, or use the VS Code Live Server extension.
4. The app loads sample inventory data on first use.

No build tools, package installation or backend server are required.

## Publish with GitHub Pages

1. Create a GitHub repository named `mototrack`.
2. Upload all files and folders in this project. Keep `index.html` in the repository root.
3. Open the repository's **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select the `main` branch and `/ (root)` folder, then save.
6. Wait for GitHub Pages to publish the site. Your public URL will appear in the Pages settings.

## Data and limitations

This is a frontend portfolio/demo project. Inventory and sales data are stored in the current browser using `localStorage`. Data is not synced between devices or users, and clearing browser storage can remove saved data. Do not use it as a production accounting or inventory system without adding a secure backend, database, authentication, backups and server-side validation.

## Suggested future improvements

- Backend API and database
- User authentication and roles
- Supplier and purchase-order management
- Printable invoices and receipts
- Advanced sales charts and date filters
- Automated backups

## Author

Add your name, GitHub profile and portfolio URL here.
