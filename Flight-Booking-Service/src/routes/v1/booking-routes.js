const express = require('express');

const router = express.Router();

const {BookingController} = require('../../controllers')



router.post('/' , BookingController.createBooking )
router.post('/payment' , BookingController.makePayment )
router.get('/user/:userId', BookingController.getAllBookingsByUser);
router.get('/:id', BookingController.getBookingById);


module.exports = router;