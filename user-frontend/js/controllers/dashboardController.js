angular.module('vehicleServiceApp')
.controller('DashboardController', ['$scope', 'VehicleService', 'BookingService', 'InvoiceService', function($scope, VehicleService, BookingService, InvoiceService) {
    $scope.loading = true;
    $scope.stats = {
        vehicles: 0,
        bookings: 0,
        pendingInvoices: 0,
        completedServices: 0
    };
    $scope.recentBookings = [];
    $scope.recentInvoices = [];
    
    // Load dashboard data
    function loadDashboardData() {
        $scope.loading = true;
        
        // Load vehicles count
        VehicleService.getUserVehicles()
            .then(function(response) {
                $scope.stats.vehicles = response.data.count;
            })
            .catch(function(error) {
                console.error('Error loading vehicles:', error);
            });
        
        // Load bookings
        BookingService.getUserBookings({ limit: 5 })
            .then(function(response) {
                $scope.stats.bookings = response.data.total;
                $scope.recentBookings = response.data.bookings;
                
                // Count completed services
                $scope.stats.completedServices = response.data.bookings
                    .filter(booking => booking.status === 'Completed').length;
            })
            .catch(function(error) {
                console.error('Error loading bookings:', error);
            });
        
        // Load invoices
        InvoiceService.getUserInvoices({ limit: 5 })
            .then(function(response) {
                $scope.recentInvoices = response.data.invoices;
                
                // Count pending invoices
                $scope.stats.pendingInvoices = response.data.invoices
                    .filter(invoice => invoice.paymentStatus === 'Pending').length;
                
                $scope.loading = false;
            })
            .catch(function(error) {
                console.error('Error loading invoices:', error);
                $scope.loading = false;
            });
    }
    
    // Initialize dashboard
    loadDashboardData();
    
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
    
    $scope.getPaymentStatusClass = function(status) {
        switch(status) {
            case 'Paid': return 'success';
            case 'Partially Paid': return 'warning';
            case 'Pending': return 'danger';
            case 'Overdue': return 'dark';
            default: return 'light';
        }
    };
}]);