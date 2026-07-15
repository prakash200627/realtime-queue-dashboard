# Real-Time Queue Management System - Frontend

This is the React-based frontend for the Real-Time Queue Management System. It provides interfaces for Customers, Operators, and Admins to interact with the queue system.

## Features

- **Role-Based Dashboards**:
    - **Customer**: Generate tickets, view wait time and position.
    - **Operator**: Call next ticket, mark service as completed.
    - **Admin**: Manage queues and counters, view analytics.
- **Real-Time Updates**: Live updates of queue status.
- **Responsive Design**: Built with Tailwind CSS for mobile and desktop support.

## Prerequisites

- Node.js (v14+)
- npm

## Setup and Installation

1.  **Navigate to the frontend directory**:
    ```bash
    cd frontend
    ```

2.  **Install dependencies**:
    ```bash
    npm install
    ```

3.  **Environment Configuration**:
    Create a `.env` file if needed to specify the backend URL (default is usually `http://localhost:5000`).

## Running the Application

1.  **Start the development server**:
    ```bash
    npm run dev
    ```

2.  **Access the application**:
    Open your browser and navigate to the URL shown in the terminal (usually `http://localhost:5173`).

## Project Structure

- `src/`: Source code
    - `components/`: Reusable UI components
    - `pages/`: Application pages (Dashboards, Login)
    - `context/`: React Context (Auth)
    - `api/`: API integration (Axios)
