# Product Performance Tracker - Complete Development Plan

## Project Goal

Build a simple internal web application where a company can record
dress/product performance data.

The system will:

-   Add products
-   Store product information
-   Track impressions, orders, and sales
-   Increase counters with buttons
-   Export data to Excel
-   Allow AI analysis later

This is NOT a full ecommerce system.

------------------------------------------------------------------------

# Technology Stack

## Frontend

-   Next.js
-   TypeScript
-   Tailwind CSS

## Backend / Database

-   Firebase Firestore

## Authentication

-   Firebase Authentication

## Image Storage

-   Firebase Storage

## Deployment

-   Vercel

## Excel Handling

-   SheetJS (xlsx)

------------------------------------------------------------------------

# Phase 1 - Project Setup

## Tasks

1.  Create Next.js project

2.  Configure:

-   TypeScript
-   Tailwind CSS
-   ESLint

3.  Create Firebase project

4.  Enable:

-   Firestore Database
-   Firebase Authentication
-   Firebase Storage

5.  Connect Next.js with Firebase

6.  Deploy first version to Vercel

------------------------------------------------------------------------

# Phase 2 - Authentication

## Goal

Only authorized users can access the dashboard.

Features:

-   Login page
-   Google authentication
-   Protected dashboard routes
-   Logout button

------------------------------------------------------------------------

# Phase 3 - Database Design

## Products Collection

Each product document:

    uid
    productName
    buyingPrice
    sellingPrice
    stock
    impressions
    orders
    sold
    imageUrl
    createdAt
    updatedAt

Example:

    {
     uid: "D001",
     productName: "Pink Dress",
     buyingPrice: 1200,
     sellingPrice: 2200,
     stock: 50,
     impressions: 500,
     orders: 40,
     sold: 30
    }

------------------------------------------------------------------------

# Phase 4 - Product Management

## Add Product

Create form:

Fields:

-   Product UID
-   Product Name
-   Buying Price
-   Selling Price
-   Initial Stock
-   Image

Save to Firebase.

------------------------------------------------------------------------

## Product List

Display:

-   Image
-   Name
-   UID
-   Stock
-   Views
-   Orders
-   Sold

Features:

-   Search
-   Sort
-   Open details

------------------------------------------------------------------------

# Phase 5 - Product Details Page

Each product will have a dashboard.

Example:

    Pink Dress

    Stock: 50

    Impressions: 500

    Orders: 40

    Sold: 30

Buttons:

    +1 Impression

    +5 Impression

    +1 Order

    +5 Order

    +1 Sold

    +5 Sold

When sold increases:

Stock decreases automatically.

Example:

Before:

    Stock 50
    Sold 30

After:

    Stock 49
    Sold 31

------------------------------------------------------------------------

# Phase 6 - Activity History

Create:

## Activity Logs Collection

Store every change.

Fields:

    productUid
    action
    quantity
    date

Example:

    Product: D001

    Action: Sold

    Quantity: +1

    Date: 12 Dec 2026

Purpose:

-   Daily reports
-   Monthly reports
-   Trend analysis

------------------------------------------------------------------------

# Phase 7 - Dashboard

Create overview page.

Cards:

    Total Products

    Total Stock

    Total Impressions

    Total Orders

    Total Sold

------------------------------------------------------------------------

# Phase 8 - Excel Export

Add export button.

Export:

-   Product data
-   Sales data
-   Performance data

Excel columns:

    UID
    Product Name
    Price
    Stock
    Impressions
    Orders
    Sold
    Conversion Rate

------------------------------------------------------------------------

# Phase 9 - Reports

Create simple reports.

## Product Ranking

Show:

-   Most Sold
-   Most Ordered
-   Most Viewed

## Conversion

Calculate:

    Order Rate

    Orders / Impressions

    Sales Rate

    Sold / Orders

------------------------------------------------------------------------

# Phase 10 - AI Analysis Ready

Prepare data export.

Export:

-   CSV
-   JSON

AI prompt example:

    Analyze this product performance data.

    Find:

    - Best selling products
    - Poor performing products
    - High demand products
    - Products needing restock
    - Products with low conversion
    - Recommendations

------------------------------------------------------------------------

# Phase 11 - UI Improvement

Keep design simple.

Pages:

    /login

    /dashboard

    /products

    /products/add

    /products/[uid]

    /reports

    /settings

Components:

    ProductCard

    ProductTable

    CounterButton

    StatsCard

    ExportButton

------------------------------------------------------------------------

# Security Rules

Implement:

-   Only logged-in users can read data
-   Only logged-in users can modify products
-   Validate Firebase requests

------------------------------------------------------------------------

# Future Features

## Version 2

-   Categories
-   Size tracking
-   Color tracking
-   Supplier information
-   Multiple users

## Version 3

-   Barcode scanner
-   QR code
-   Invoice
-   Customer records

## Version 4

-   AI automatic reports
-   Sales prediction
-   Restock prediction

------------------------------------------------------------------------

# Final Development Order

1.  Setup Next.js
2.  Setup Firebase
3.  Authentication
4.  Database
5.  Add Product
6.  Product List
7.  Product Details
8.  Counter System
9.  Activity Logs
10. Dashboard
11. Excel Export
12. Reports
13. AI Ready Export
14. Deploy on Vercel
