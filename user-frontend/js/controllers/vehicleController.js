angular.module('vehicleServiceApp')
.controller('VehicleController', ['$scope', '$routeParams', '$location', 'VehicleService', 'AuthService', function($scope, $routeParams, $location, VehicleService, AuthService) {
    $scope.vehicles = [];
    $scope.vehicle = null;
    $scope.vehicleData = {};
    $scope.loading = true;
    $scope.isAuthenticated = AuthService.isAuthenticated();
    
    // Initialize
    $scope.init = function() {
        if ($routeParams.id) {
            if ($location.path().includes('/edit/')) {
                $scope.loadVehicleForEdit($routeParams.id);
            } else {
                $scope.loadVehicle($routeParams.id);
            }
        } else {
            $scope.loadVehicles();
        }
    };
    
    // Load all vehicles
    $scope.loadVehicles = function() {
        $scope.loading = true;
        
        VehicleService.getAllVehicles()
            .then(function(response) {
                $scope.vehicles = response.data.vehicles || [];
                $scope.loading = false;
            })
            .catch(function(error) {
                console.error('Error loading vehicles:', error);
                showToast('Error loading vehicles', 'error');
                $scope.loading = false;
            });
    };
    
    // Load single vehicle
    $scope.loadVehicle = function(id) {
        $scope.loading = true;
        
        VehicleService.getVehicleById(id)
            .then(function(response) {
                $scope.vehicle = response.data.vehicle;
                $scope.loading = false;
            })
            .catch(function(error) {
                console.error('Error loading vehicle:', error);
                showToast('Vehicle not found', 'error');
                $scope.loading = false;
                $location.path('/vehicles');
            });
    };
    
    // Load vehicle for editing
    $scope.loadVehicleForEdit = function(id) {
        $scope.loading = true;
        
        VehicleService.getVehicleById(id)
            .then(function(response) {
                $scope.vehicle = response.data.vehicle;
                $scope.vehicleData = angular.copy($scope.vehicle);
                $scope.loading = false;
            })
            .catch(function(error) {
                console.error('Error loading vehicle:', error);
                showToast('Vehicle not found', 'error');
                $scope.loading = false;
                $location.path('/vehicles');
            });
    };
    
    // Add vehicle
    $scope.addVehicle = function() {
        $scope.loading = true;
        
        VehicleService.createVehicle($scope.vehicleData)
            .then(function(response) {
                showToast('Vehicle added successfully', 'success');
                $location.path('/vehicles');
                $scope.loading = false;
            })
            .catch(function(error) {
                console.error('Error adding vehicle:', error);
                showToast(error.data.message || 'Error adding vehicle', 'error');
                $scope.loading = false;
            });
    };
    
    // Update vehicle
    $scope.updateVehicle = function() {
        $scope.loading = true;
        
        VehicleService.updateVehicle($scope.vehicle._id, $scope.vehicleData)
            .then(function(response) {
                showToast('Vehicle updated successfully', 'success');
                $location.path('/vehicles');
                $scope.loading = false;
            })
            .catch(function(error) {
                console.error('Error updating vehicle:', error);
                showToast(error.data.message || 'Error updating vehicle', 'error');
                $scope.loading = false;
            });
    };
    
    // Delete vehicle
    $scope.deleteVehicle = function(id) {
        if (confirm('Are you sure you want to delete this vehicle?')) {
            VehicleService.deleteVehicle(id)
                .then(function(response) {
                    showToast('Vehicle deleted successfully', 'success');
                    $scope.loadVehicles();
                })
                .catch(function(error) {
                    console.error('Error deleting vehicle:', error);
                    showToast(error.data.message || 'Error deleting vehicle', 'error');
                });
        }
    };
    
    // Book service for vehicle
    $scope.bookService = function(vehicle) {
        localStorage.setItem('selectedVehicle', JSON.stringify(vehicle));
        $location.path('/bookings/new');
    };
    
    // Initialize controller
    $scope.init();
}]);