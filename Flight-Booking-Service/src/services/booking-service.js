const axios = require("axios");
const { BookingRepository } = require("../repositories");
const db = require("../models");
const { ServerConfig } = require("../config");
const AppError = require("../utils/errors/app-error");
const { StatusCodes } = require("http-status-codes");
 const bookingRepository = new BookingRepository();
 const {ENUMS} = require('../utils/common')
 const {BOOKED} = ENUMS.Booking_Status
 const {Queue} = require('../config');
const { text } = require("express");
 const {generateTicketPDFBuffer} = require('../utils/pdfGenerator')

const { PassengerDetails, sequelize } = require('../models'); // import model

async function createBooking(data) {
  const transaction = await sequelize.transaction();

  try {
  
    const flight = await axios.get(
      `${ServerConfig.FLIGHT_SERVICE}/api/v1/flights/${data.flightId}`
    );

    if (data.noOfSeats > flight.data.data.totalSeats) {
      throw new AppError("Not enough seats available", StatusCodes.BAD_REQUEST);
    }

 
    const totalBillingAmount = data.noOfSeats * flight.data.data.price;
    const bookingPayload = { ...data, totalCost: totalBillingAmount };

 
    const booking = await bookingRepository.createBooking(bookingPayload, transaction);

 
    if (data.passengers && Array.isArray(data.passengers)) {
      const passengersWithBookingId = data.passengers.map(p => ({
        ...p,
        bookingId: booking.id
      }));

      await PassengerDetails.bulkCreate(passengersWithBookingId, { transaction });
    }

 
    await axios.patch(
      `${ServerConfig.FLIGHT_SERVICE}/api/v1/flights/${data.flightId}/seats`,
      { seats: data.noOfSeats, dec: 1 }
    );

    await transaction.commit();
    return booking;

  } catch (error) {
    await transaction.rollback();
    throw error;
  }
}



async function makePayment(data){
  const transaction = await db.sequelize.transaction();
  try{
    const bookingDetails = await bookingRepository.get(data.bookingId, transaction);
    if(bookingDetails.status == 'CANCELLED'){
      throw new AppError('The booking is already cancelled' , StatusCodes.BAD_REQUEST)
    }
    if(bookingDetails.status == BOOKED){
      throw new AppError('The booking is already confirmed' , StatusCodes.BAD_REQUEST)
    }
    const bookingTime = new Date(bookingDetails.createdAt);
    const currentTime = new Date();
    const timeDiff = (currentTime - bookingTime) / (1000 * 60); // in minutes
    if(timeDiff > 30){
       await cancelBooking(data.bookingId) ;
      throw new AppError('Booking time exceeded. Please book again' , StatusCodes.BAD_REQUEST)
    }
    if(bookingDetails.totalCost != data.totalCost){
      throw new AppError('The amount of payment does not match' , StatusCodes.BAD_REQUEST)
    }
    if(bookingDetails.userId != data.userId){
      throw new AppError('The user correspond to booking does not match' , StatusCodes.BAD_REQUEST);
    }

     const flight = await axios.get(
      `${ServerConfig.FLIGHT_SERVICE}/api/v1/flights/${bookingDetails.flightId}`
    );


  
 

     const passenger = await PassengerDetails.findAll({
      where: { bookingId: data.bookingId },
      attributes: ['name', 'age', 'gender', 'email']
    });

     console.log(passenger[0].name)


    const response = await bookingRepository.update({ status: BOOKED }, data.bookingId, transaction);

      const pdfBuffer = await generateTicketPDFBuffer({
      bookingId: bookingDetails.id,
      name: passenger[0].name,
      age: passenger[0].age,
      gender: passenger[0].gender,
      flightNumber: flight.data.data.flightNumber,
      from: flight.data.data.departureAirportId,
      to: flight.data.data.arrivalAirportId,
      departureTime: new Date(flight.data.data.departureTime).toLocaleString(),
      arrivalTime: new Date(flight.data.data.arrivalTime).toLocaleString(),
      totalCost: bookingDetails.totalCost,
    });

    const ticketTemplate = `
      <div style="font-family:Arial, sans-serif; border:1px solid #ccc; border-radius:8px; padding:20px; background:#f9f9f9;">
        <h2 style="color:#007bff;">✈️ Flight Ticket Confirmation</h2>
        <p>Hi <strong>${passenger[0].name}</strong>,</p>
        <p>We’re thrilled to inform you that your flight booking was <b>successful!</b></p>

        <hr>
        <h3>🧾 Booking Details</h3>
        <p><b>Booking ID:</b> ${bookingDetails.id}</p>
        <p><b>Passenger Name:</b> ${passenger[0].name}</p>
        <p><b>Age:</b> ${passenger[0].age}</p>
        <p><b>Gender:</b> ${passenger[0].gender}</p>
        <p><b>Flight Name:</b> ${flight.data.data.flightNumber}</p>
        <p><b>From:</b> ${flight.data.data.departureAirportId}</p>
        <p><b>To:</b> ${flight.data.data.arrivalAirportId}</p>
        <p><b>Departure Time:</b> ${new Date(flight.data.data.departureTime).toLocaleString()}</p>
        <p><b>Arrival Time:</b> ${new Date(flight.data.data.arrivalTime).toLocaleString()}</p>
        <p><b>Total Price:</b> ₹${bookingDetails.totalCost}</p>

        <hr>
        <p>🎉 Thank you for choosing <b>Tripma</b>! Have a pleasant journey!</p>
        <p style="font-size:0.9em;color:gray;">This is an automated ticket. No signature required.</p>
      </div>
    `;

     Queue.sendData({
      subject: 'BOOKING Successful ',
      recepientEmail: passenger[0].email,
      html: ticketTemplate,
      pdfBuffer: pdfBuffer.toString('base64')
    });
     await transaction.commit();
    return response;


  }catch(error){
    console.log(error)
    await transaction.rollback();
    throw error;
  }
}


async function cancelBooking(bookingId){
  const transaction = await db.sequelize.transaction();
  try{
    const bookingDetails = await bookingRepository.get(bookingId, transaction);
    if(bookingDetails.status == 'CANCELLED'){
       await transaction.commit();
       return true;
    }
    console.log(bookingDetails)
    await axios.patch(
      `${ServerConfig.FLIGHT_SERVICE}/api/v1/flights/${bookingDetails.flightId}/seats`,
      { seats: bookingDetails.noOfSeats , dec : 0  }
    );


    await bookingRepository.update( {status:'CANCELLED'} , bookingId , transaction )
    await transaction.commit();
    return true;
  }catch(error){
    await transaction.rollback();
    throw error;
  }
}


async function cancleOldBookings(){
   try {
    const time = new Date(Date.now() - 30*1000);
    const response = await bookingRepository.cancleOldBookings(time);
    return response;
   } catch (error) {
     console.log(error);
     throw error;
   }
}


async function getAllBookingsByUser(userId) {
  try {
    const bookings = await bookingRepository.findAll({
      where: { userId },
      include: [
        {
          model: PassengerDetails,
          attributes: ['name', 'age', 'gender']
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    return bookings;
  } catch (error) {
    throw error;
  }
}


async function getAllBookingsByUser(userId) {
  try {
    return await bookingRepository.getAllBookingsByUser(userId);
  } catch (error) {
    throw error;
  }
}

async function getBookingById(bookingId) {
  try {
    // Step 1: Get booking from DB
    const booking = await bookingRepository.getBookingById(bookingId);

    if (!booking) {
      throw new Error("Booking not found");
    }

    // Step 2: Get flight from Flight Service using flightId
    const flightResponse = await axios.get(
      `${ServerConfig.FLIGHT_SERVICE}/api/v1/flights/${booking.flightId}`
    );

    const flight = flightResponse.data.data;

    // Step 3: Return combined response
    return {
      booking,
      flight,
    };
  } catch (error) {
    throw error;
  }
}

module.exports = {
  createBooking,
  makePayment,
  cancleOldBookings,
  getAllBookingsByUser,
  getBookingById
};
