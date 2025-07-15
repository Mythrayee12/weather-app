# Weather App

A simple and responsive weather application built with React that fetches real-time weather data for any city.

## Features

- Search for current weather by city name
- Displays temperature, humidity, wind speed, and weather conditions
- 5-hour forecast view
- User-friendly and responsive UI
- Weather condition icons and emojis for better visualization

## Demo

Check out the live demo here: [https://weather-app-one-woad-13.vercel.app/](https://weather-app-one-woad-13.vercel.app/)

## Technologies Used

- React
- Tailwind CSS
- OpenWeatherMap API
- Fetch API

## Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/yourusername/weather-app.git
   cd weather-app
Install dependencies:

bash
Copy
Edit
npm install
Create a .env file in the root directory and add your API key:

env
Copy
Edit
REACT_APP_WEATHER_API_KEY=your_api_key_here
Start the development server:

bash
Copy
Edit
npm start
Open your browser at http://localhost:3000 to view the app.

Usage
Enter the city name in the search bar.

Press Enter or click the search button.

View current weather and 5-hour forecast.

API Key
This app uses the OpenWeatherMap API. You can get your free API key by signing up at https://openweathermap.org/api.

#Folder Structure
bash
Copy
Edit
weather-app/
│
├── public/           # Static assets
├── src/
│   ├── components/   # React components
│   ├── styles/       # CSS or Tailwind files
│   ├── App.js        # Main app component
│   ├── index.js      # React entry point
│   └── ...
├── .env              # Environment variables (not committed)
├── package.json
└── README.md
#Contributing
Contributions are welcome! Please fork the repository and create a pull request.

#License
This project is licensed under the MIT License.
