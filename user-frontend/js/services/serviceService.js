angular.module('vehicleServiceApp')
.service('ServiceService', ['ApiService', function(ApiService) {
    
    this.getAllServices = function() {
        return ApiService.get('/services');
    };
    
    this.getServiceById = function(id) {
        return ApiService.get('/services/' + id);
    };
    
    this.getServicesByCategory = function(category) {
        return ApiService.get('/services/category/' + category);
    };
}]);