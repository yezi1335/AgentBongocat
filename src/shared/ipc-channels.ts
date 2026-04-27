export const IPC = {
  // Chat
  CHAT_SEND_MESSAGE: 'chat:send-message',
  CHAT_STREAM_CHUNK: 'chat:stream-chunk',
  CHAT_STREAM_END: 'chat:stream-end',
  CHAT_STREAM_ERROR: 'chat:stream-error',
  CHAT_STOP_STREAM: 'chat:stop-stream',
  CHAT_LOAD_HISTORY: 'chat:load-history',
  CHAT_CLEAR_HISTORY: 'chat:clear-history',

  // Settings
  SETTINGS_GET: 'settings:get',
  SETTINGS_SET: 'settings:set',
  SETTINGS_SET_API_KEY: 'settings:set-api-key',
  SETTINGS_HAS_API_KEY: 'settings:has-api-key',
  SETTINGS_VALIDATE_KEY: 'settings:validate-key',

  // Assets
  ASSET_LOAD_RIVE: 'asset:load-rive',
  ASSET_LOAD_ITEM_ICON: 'asset:load-item-icon',

  // Global Input
  INPUT_TAP: 'input:tap',
  INPUT_ACTIVITY: 'input:activity',

  // Window
  WINDOW_TOGGLE_CHAT: 'window:toggle-chat',
  WINDOW_SAVE_POSITION: 'window:save-position',
  WINDOW_GET_POSITION: 'window:get-position',
  WINDOW_SET_IGNORE_MOUSE: 'window:set-ignore-mouse',
  WINDOW_MOVE_BY: 'window:move-by',
  WINDOW_EXPAND_MENU: 'window:expand-menu',
  WINDOW_COLLAPSE_MENU: 'window:collapse-menu',
  WINDOW_BLUR: 'window:blur',

  // Inventory
  INVENTORY_GET_STATE: 'inventory:get-state',
  INVENTORY_ADD_ITEM: 'inventory:add-item',
  INVENTORY_REMOVE_ITEM: 'inventory:remove-item',
  INVENTORY_EQUIP: 'inventory:equip',
  INVENTORY_UNEQUIP: 'inventory:unequip',
  INVENTORY_GET_EQUIPPED: 'inventory:get-equipped',
  INVENTORY_GET_CRAFTABLE: 'inventory:get-craftable',
  INVENTORY_CRAFT: 'inventory:craft',
} as const
