module.exports = {
  port: process.env.PORT || 3000,
  
  pagination: {
    defaultLimit: 10,
    maxLimit: 20
  },
  
  orderStatuses: ['new', 'processing', 'ready_for_pickup', 'completed', 'canceled'],
  
  apiPrefix: '/api',
  
  admin: {
    username: 'admin',
    password: 'admin123'
  },
  
  phoneRegex: /^\+7\(\d{3}\)\d{3}-\d{2}-\d{2}$/,
  
  nameLimits: {
    min: 3,
    max: 50
  },
  
  statsCacheTtl: 300000 // 5 минут
};