<p align="center">
  <img src="assets/icon.png" width="96" alt="ShoeXpress logo" />
</p>

<h1 align="center">ShoeXpress</h1>

<p align="center">
  A modern sneaker store app built with React Native (React Native CLI).
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React%20Native-0.88-61DAFB?logo=react&logoColor=white" alt="React Native 0.88" />
  <img src="https://img.shields.io/badge/platform-iOS-lightgrey" alt="iOS" />
</p>

## Screenshots

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/01-launch.png" width="200" alt="Launch screen" /><br /><sub>Launch</sub></td>
    <td align="center"><img src="docs/screenshots/02-home.png" width="200" alt="Home screen" /><br /><sub>Home</sub></td>
    <td align="center"><img src="docs/screenshots/03-catalog.png" width="200" alt="Product catalog" /><br /><sub>Catalog</sub></td>
    <td align="center"><img src="docs/screenshots/04-details.png" width="200" alt="Product details" /><br /><sub>Details</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/05-favorites.png" width="200" alt="Favorites" /><br /><sub>Favorites</sub></td>
    <td align="center"><img src="docs/screenshots/06-cart.png" width="200" alt="Cart" /><br /><sub>Cart</sub></td>
    <td align="center"><img src="docs/screenshots/07-payment.png" width="200" alt="Payment" /><br /><sub>Payment</sub></td>
    <td align="center"><img src="docs/screenshots/08-order-confirmed.png" width="200" alt="Order confirmed" /><br /><sub>Order confirmed</sub></td>
  </tr>
</table>

## Features

- **Animated launch screen** and a **welcome walkthrough** on first launch
- **Browse** 21 sneakers and boots across Nike, Jordan, Adidas, New Balance, Vans, Converse and Dr. Martens
- **Search** by model or brand, filter with brand chips, and a featured drop banner
- **Product details** with a parallax photo, ratings, description and US sizes 7–11
- **Favorites** saved with one tap
- **Cart** with per-size quantities, an order summary and a floating checkout bar
- **Checkout** with card, Apple Pay, Google Pay or wallet, and an animated order confirmation
- **Order history** with order numbers, dates and items
- Sign up, log in and reset password screens with input validation
- Cart, favorites and orders are saved on the device
- Dark theme with a volt accent, haptic feedback, fade-in images and a frosted tab bar

## Tech stack

| | |
|---|---|
| Framework | React Native 0.88 (React Native CLI), React 19 |
| Navigation | React Navigation 7 (native stack + bottom tabs) |
| State | Zustand 5 + Immer, persisted with AsyncStorage |
| UI | react-native-linear-gradient, @react-native-community/blur, react-native-haptic-feedback, react-native-svg, @react-native-vector-icons/ionicons |
| Testing | Jest (@react-native/jest-preset) + React Native Testing Library |

## Getting started

Requires Xcode, Node 22+, Ruby with Bundler, and CocoaPods.

```sh
npm install
bundle install      # first time only
npm run pods        # installs iOS native dependencies
npm run ios         # builds and installs the app on a USB-connected iPhone
```

The first iOS build takes a while. After that, `npm start` and pressing `i` reopens the app, and JavaScript changes reload instantly. Run `npm run pods` again after adding a package with native code.

| Command | What it does |
|---|---|
| `npm run ios` | Build and run on a connected iPhone (Developer Mode on, Apple ID signed in to Xcode) |
| `npm start` | Start Metro, the JavaScript dev server |
| `npm run pods` | Install iOS native dependencies |
| `npm test` | Run the tests |
| `npm run lint` | Lint the project |

## Project structure

```
App.jsx                 Launch screen, navigation, toasts
index.js                App entry point
ios/                    Native iOS project (open ios/ShoeXpress.xcworkspace in Xcode)
src/
  Constants/            Theme (colors, type, spacing), shoe catalog, photo credits
  components/           ShoeCard, CartItem, OrderHistoryCard, SuccessOverlay, ...
  components/ui/        Design-system pieces: Button, TextField, Logo, EmptyState, ...
  navigations/          Stack and tab navigators
  screens/              Launch, Welcome, auth, Home, Details, Cart, Payment, ...
  store/                Zustand store (cart, favorites, orders)
assets/                 App icon and splash artwork (source files)
src/assets/fonts/       Poppins, linked into the iOS app with `npx react-native-asset`
docs/screenshots/       README screenshots
```

## Notes

- Sign up and login are front-end only for now: they validate input but don't connect to a backend.
- Product photos are CC0 (public domain) from StockSnap and rawpixel. Photographers are credited in the app under **About**.
