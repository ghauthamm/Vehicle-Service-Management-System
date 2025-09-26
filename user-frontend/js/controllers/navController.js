angular.module('vehicleServiceApp')
.controller('NavController', ['$scope', '$location', 'AuthService', function($scope, $location, AuthService) {
    $scope.isAuthenticated = AuthService.isAuthenticated();
    $scope.user = AuthService.getCurrentUser();
    
    // Watch for authentication changes
    $scope.$on('$routeChangeSuccess', function() {
        $scope.isAuthenticated = AuthService.isAuthenticated();
        $scope.user = AuthService.getCurrentUser();
    });
    
    $scope.logout = function() {
        AuthService.logout();
        $location.path('/');
        showToast('Logged out successfully', 'success');
    };
}]);