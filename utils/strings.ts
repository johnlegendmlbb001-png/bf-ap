export const ADMIN_ACTIONS = {
  COPY_GMAIL: "Copy Gmail",
  COPY_ORDER_ID: "Copy Order ID",
  COPY_PLAYER_ID: "Copy Player ID",
  COPY_TXN_ID: "Copy Txn ID",
  COPY_CODE: "Copy code",
  CLEAR_SEARCH: "Clear search",
  CLOSE: "Close",
  MARK_SUCCESS: "Mark Success",
  MARK_FAILED: "Mark Failed",
  ADJUST: "Adjust",
  FILTER: "Filter",
  FILTERS: "Filters",
  FILTER_ORDERS: "Filter Orders",
  FILTER_TRANSACTIONS: "Filter Transactions",
  NO_ACTIVE_FILTERS: "No active filters",
} as const;

export const ADMIN_COLUMNS = {
  GAME_AND_ORDER: "Game & Order",
  DATE_AND_TIME: "Date & Time",
  DATE: "Date",
  USER_GMAIL: "User (Gmail)",
  ITEM_NAME: "Item Name",
  PAYMENT: "Payment",
  PRICE: "Price",
  STATUS: "Status",
  ACTIONS: "Actions",
  ACTION: "Action",
  AMOUNT: "Amount",
  TYPE: "Type",
  DETAILS: "Details",
  ROLE: "Role",
  LAST_ACTIVE: "Last Active",
  BALANCE: "Balance",
  TRANSACTION_ID: "Transaction ID",
  ORDER_ID: "Order ID",
  PLAYER_ID: "Player ID",
} as const;

export const ADMIN_STATUS = {
  LOADING: "Loading...",
  SUCCESS: "Success",
  FAILED: "Failed",
  PENDING: "Pending",
  REJECTED: "Rejected",
  CONFIRMED: "Confirmed",
  EXPIRED: "Expired",
  MISSING_HASH: "Missing Hash",
} as const;

export const CHECKOUT_ACTIONS = {
  ORDER_NOW: "Order Now",
  SECURE_CHECKOUT: "Secure Checkout",
  BUY_NOW: "Buy Now",
  RETRY_PAYMENT: "Retry Payment",
  SHARE_ON_WHATSAPP: "Share on WhatsApp",
} as const;

export const CHECKOUT_LABELS = {
  SELECTED: "Selected:",
  UNAVAILABLE: "Unavailable",
  OUT_OF_STOCK: "Out of Stock",
  ORDER_ID: "Order ID",
  PLAYER_ID: "Player ID",
  TRANSACTION_DETAILS: "Transaction Details",
  PAYMENT_SUCCESSFUL: "Payment successful!",
  TOP_UP_SUCCESSFUL: "TOP-UP SUCCESSFUL",
  TOP_UP_FAILED: "TOP-UP FAILED",
  VERIFICATION_TIMEOUT: "Verification Timeout",
} as const;
