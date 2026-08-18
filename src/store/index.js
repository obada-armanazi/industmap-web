import { configureStore } from '@reduxjs/toolkit'
import { authReducer, productReducer, cartReducer, favoritesReducer, locationReducer, addressesReducer } from './slices'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    products: productReducer,
    cart: cartReducer,
    favorites: favoritesReducer,
    location: locationReducer,
    addresses: addressesReducer
  }
})