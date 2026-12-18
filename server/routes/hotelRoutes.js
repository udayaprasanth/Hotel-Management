const express = require('express');
const {
  createHotel,
  getHotels,
  getHotelById,
  updateHotel,
  deleteHotel,
} = require('../controllers/hotelController');
const { upload } = require('../middleware/upload');

const router = express.Router();

router.route('/').get(getHotels).post(upload.single('image'), createHotel);

router
  .route('/:id')
  .get(getHotelById)
  .put(upload.single('image'), updateHotel)
  .delete(deleteHotel);

module.exports = router;
