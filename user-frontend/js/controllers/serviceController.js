angular.module('vehicleServiceApp')
.controller('ServiceController', ['$scope', '$routeParams', '$location', 'ServiceService', 'AuthService', function($scope, $routeParams, $location, ServiceService, AuthService) {
    $scope.services = [];
    $scope.service = null;
    $scope.loading = true;
    $scope.selectedCategory = '';
    $scope.isAuthenticated = AuthService.isAuthenticated();
    
    // Initialize
    $scope.init = function() {
        if ($routeParams.id) {
            // Load single service
            $scope.loadService($routeParams.id);
        } else {
            // Load all services
            $scope.loadServices();
        }
    };
    
    // Load all services
    $scope.loadServices = function() {
        $scope.loading = true;
        
        ServiceService.getAllServices()
            .then(function(response) {
                $scope.services = response.data.services || [];
                $scope.loading = false;
            })
            .catch(function(error) {
                console.error('Error loading services:', error);
                showToast('Error loading services', 'error');
                $scope.loading = false;
            });
    };
    
    // Load single service
    $scope.loadService = function(id) {
        $scope.loading = true;
        
        ServiceService.getServiceById(id)
            .then(function(response) {
                $scope.service = response.data.service;
                $scope.loading = false;
            })
            .catch(function(error) {
                console.error('Error loading service:', error);
                showToast('Service not found', 'error');
                $scope.loading = false;
            });
    };
    
    // Filter by category
    $scope.filterByCategory = function() {
        if ($scope.selectedCategory) {
            ServiceService.getServicesByCategory($scope.selectedCategory)
                .then(function(response) {
                    $scope.services = response.data.services || [];
                })
                .catch(function(error) {
                    console.error('Error filtering services:', error);
                    showToast('Error filtering services', 'error');
                });
        } else {
            $scope.loadServices();
        }
    };
    
    // Book service
    $scope.bookService = function(service) {
        if (!AuthService.isAuthenticated()) {
            $location.path('/login');
            return;
        }
        
        // Store selected service in localStorage for booking
        localStorage.setItem('selectedService', JSON.stringify(service || $scope.service));
        $location.path('/bookings/new');
    };
    
    // Initialize controller
    $scope.init();
}]);