const express = require('express');
const rateLimit = require('express-rate-limit');
const {createProxyMiddleware} = require('http-proxy-middleware');
const cors = require('cors')

const { ServerConfig } = require('./config');
const apiRoutes = require('./routes');

const app = express();
app.use(cors());

const limiter = rateLimit({
    windowMs: 2 * 60 * 1000, // 2 minutes
    max: 20, // Limit each IP to 3 requests per windowMs
    message: 'Too many requests from this IP, please try again later.'
});


app.use(limiter);



app.use('/flightsService', createProxyMiddleware({
    target:ServerConfig.FLIGHT_SERVICE_URL,
    changeOrigin: true,
    pathRewrite: {'^/flightsService': '/', // remove /api prefix when forwarding the request
  },
}));

app.use('/bookingsService', createProxyMiddleware({
    target: ServerConfig.BOOKING_SERVICE_URL,
    changeOrigin: true,
    pathRewrite: {'^/bookingsService': '/', // remove /api prefix when forwarding the request
  },
}));

app.get("/ping" , (req , res) =>{
  res.json({msg : 'ok'})
})
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api', apiRoutes);

const server = app.listen(ServerConfig.PORT, () => {
  console.log(`Successfully started the server on PORT : ${ServerConfig.PORT}`);
});

module.exports = { app, server };


