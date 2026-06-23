const { StatusCodes } = require("http-status-codes");
const { BookingService } = require("../services")
const {SuccessResponse , ErrorResponse} = require('../utils/common')

async function createBooking(req, res) {
  try {
    const response = await BookingService.createBooking({
      flightId: req.body.flightId,
      userId: req.body.userId,
      noOfSeats: req.body.noOfSeats,
      passengers: req.body.passengers 
    });

    SuccessResponse.data = response;
    return res.status(StatusCodes.OK).json(SuccessResponse);
  } catch (error) {
    ErrorResponse.error = error;
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json(ErrorResponse);
  }
}


 async function makePayment(req , res){
    try {
        const response = await BookingService.makePayment({
            totalCost: req.body.totalCost,
            userId: req.body.userId,
            bookingId: req.body.bookingId
        });
        SuccessResponse.data = response;
        return res.status(StatusCodes.OK)
        .json(SuccessResponse)
            
        } catch (error) {
            ErrorResponse.error=error;
            return res.status(StatusCodes.INTERNAL_SERVER_ERROR)
            .json(ErrorResponse)
        }
 }

 async function getAllBookingsByUser(req, res) {
  try {
    const response = await BookingService.getAllBookingsByUser(req.params.userId);
    SuccessResponse.data = response;
    return res.status(StatusCodes.OK).json(SuccessResponse);
  } catch (error) {
    ErrorResponse.error = error;
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json(ErrorResponse);
  }
}

async function getBookingById(req, res) {
  try {
    const response = await BookingService.getBookingById(req.params.id);
    SuccessResponse.data = response;
    return res.status(StatusCodes.OK).json(SuccessResponse);
  } catch (error) {
    ErrorResponse.error = error;
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json(ErrorResponse);
  }
}


module.exports ={
    createBooking,
    makePayment,
    getAllBookingsByUser,
    getBookingById
}