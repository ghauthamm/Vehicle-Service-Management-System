angular.module('vehicleServiceApp')
.service('VehicleService', ['ApiService', function(ApiService) {
    
    this.getAllVehicles = function() {
        return ApiService.get('/vehicles');
    };
    
    this.getUserVehicles = function() {
        return ApiService.get('/vehicles');
    };
    
    this.getVehicleById = function(id) {
        return ApiService.get('/vehicles/' + id);
    };
    
    this.createVehicle = function(vehicleData) {
        return ApiService.post('/vehicles', vehicleData);
    };
    
    this.addVehicle = function(vehicleData) {
        return ApiService.upload('/vehicles', vehicleData);
    };
    
    this.updateVehicle = function(id, vehicleData) {
        return ApiService.put('/vehicles/' + id, vehicleData);
    };
    
    this.deleteVehicle = function(id) {
        return ApiService.delete('/vehicles/' + id);
    };
}]);