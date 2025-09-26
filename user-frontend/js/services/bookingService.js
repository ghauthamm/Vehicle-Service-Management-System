angular.module('vehicleServiceApp')
.service('BookingService', ['ApiService', function(ApiService) {
    
    this.getAvailableSlots = function(date) {
        return ApiService.get('/bookings/slots/' + date);
    };
    
    this.createBooking = function(bookingData) {
        return ApiService.post('/bookings', bookingData);
    };
    
    this.getUserBookings = function(params) {
        let endpoint = '/bookings';
        if (params) {
            const queryString = Object.keys(params)
                .map(key => key + '=' + params[key])
                .join('&');
            endpoint += '?' + queryString;
        }
        return ApiService.get(endpoint);
    };
    
    this.getBookingById = function(id) {
        return ApiService.get('/bookings/' + id);
    };
    
    this.cancelBooking = function(id, reason) {
        return ApiService.put('/bookings/' + id + '/cancel', { cancellationReason: reason });
    };
}]);