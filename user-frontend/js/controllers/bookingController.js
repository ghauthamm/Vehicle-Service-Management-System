angular.module('vehicleServiceApp')
.controller('BookingController', ['$scope', '$routeParams', '$location', 'BookingService', 'VehicleService', 'ServiceService', 'AuthService', function($scope, $routeParams, $location, BookingService, VehicleService, ServiceService, AuthService) {
    $scope.bookings = [];
    $scope.booking = null;
    $scope.bookingData = {
        vehicle: null,
        service: null,
        preferredDate: '',
        preferredTime: '',
        notes: ''
    };
    $scope.vehicles = [];
    $scope.services = [];
    $scope.loading = true;
    $scope.timeSlots = [
        '09:00', '10:00', '11:00', '12:00', 
        '13:00', '14:00', '15:00', '16:00', '17:00'
    ];
    
    // Initialize
    $scope.init = function() {
        if ($routeParams.id) {
            $scope.loadBooking($routeParams.id);
        } else if ($location.path() === '/bookings/new') {
            $scope.loadCreateBookingData();
        } else {
            $scope.loadBookings();
        }
    };
    
    // Load all bookings
    $scope.loadBookings = function() {
        $scope.loading = true;
        
        BookingService.getUserBookings()
            .then(function(response) {
                $scope.bookings = response.data.bookings || [];
                $scope.loading = false;
            })
            .catch(function(error) {
                console.error('Error loading bookings:', error);
                showToast('Error loading bookings', 'error');
                $scope.loading = false;
            });
    };
    
    // Load single booking
    $scope.loadBooking = function(id) {
        $scope.loading = true;
        
        BookingService.getBookingById(id)
            .then(function(response) {
                $scope.booking = response.data.booking;
                $scope.loading = false;
            })
            .catch(function(error) {
                console.error('Error loading booking:', error);
                showToast('Booking not found', 'error');
                $scope.loading = false;
                $location.path('/bookings');
            });
    };
    
    // Load data for creating booking
    $scope.loadCreateBookingData = function() {
        $scope.loading = true;
        
        // Load user vehicles
        VehicleService.getAllVehicles()
            .then(function(response) {
                $scope.vehicles = response.data.vehicles || [];
                
                // Check if vehicle was pre-selected
                const selectedVehicle = localStorage.getItem('selectedVehicle');
                if (selectedVehicle) {
                    $scope.bookingData.vehicle = JSON.parse(selectedVehicle);
                    localStorage.removeItem('selectedVehicle');
                }
            })
            .catch(function(error) {
                console.error('Error loading vehicles:', error);
            });
        
        // Load services
        ServiceService.getAllServices()
            .then(function(response) {
                $scope.services = response.data.services || [];
                
                // Check if service was pre-selected
                const selectedService = localStorage.getItem('selectedService');
                if (selectedService) {
                    $scope.bookingData.service = JSON.parse(selectedService);
                    localStorage.removeItem('selectedService');
                }
                
                $scope.loading = false;
            })
            .catch(function(error) {
                console.error('Error loading services:', error);
                $scope.loading = false;
            });
    };
    
    // Create booking
    $scope.createBooking = function() {
        if (!$scope.bookingData.vehicle || !$scope.bookingData.service) {
            showToast('Please select both vehicle and service', 'error');
            return;
        }
        
        $scope.loading = true;
        
        const bookingPayload = {
            vehicle: $scope.bookingData.vehicle._id,
            service: $scope.bookingData.service._id,
            preferredDate: $scope.bookingData.preferredDate,
            preferredTime: $scope.bookingData.preferredTime,
            notes: $scope.bookingData.notes
        };
        
        BookingService.createBooking(bookingPayload)
            .then(function(response) {
                showToast('Booking created successfully', 'success');
                $location.path('/bookings');
                $scope.loading = false;
            })
            .catch(function(error) {
                console.error('Error creating booking:', error);
                showToast(error.data.message || 'Error creating booking', 'error');
                $scope.loading = false;
            });
    };
    
    // Cancel booking
    $scope.cancelBooking = function(id) {
        if (confirm('Are you sure you want to cancel this booking?')) {
            BookingService.cancelBooking(id)
                .then(function(response) {
                    showToast('Booking cancelled successfully', 'success');
                    $scope.loadBookings();
                })
                .catch(function(error) {
                    console.error('Error cancelling booking:', error);
                    showToast(error.data.message || 'Error cancelling booking', 'error');
                });
        }
    };
    
    // Helper functions
    $scope.getStatusClass = function(status) {
        switch(status) {
            case 'Completed': return 'success';
            case 'Confirmed': return 'info';
            case 'In Progress': return 'warning';
            case 'Pending': return 'secondary';
            case 'Cancelled': return 'danger';
            default: return 'light';
        }
    };
    
    $scope.formatDate = function(date) {
        return new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };
    
    // Set minimum date to today
    $scope.minDate = new Date().toISOString().split('T')[0];
    
    // Initialize controller
    $scope.init();
}]);