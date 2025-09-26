angular.module('vehicleServiceApp')
.controller('InvoiceController', ['$scope', '$routeParams', '$location', 'InvoiceService', function($scope, $routeParams, $location, InvoiceService) {
    $scope.invoices = [];
    $scope.invoice = null;
    $scope.loading = true;
    
    // Initialize
    $scope.init = function() {
        if ($routeParams.id) {
            $scope.loadInvoice($routeParams.id);
        } else {
            $scope.loadInvoices();
        }
    };
    
    // Load all invoices
    $scope.loadInvoices = function() {
        $scope.loading = true;
        
        InvoiceService.getUserInvoices()
            .then(function(response) {
                $scope.invoices = response.data.invoices || [];
                $scope.loading = false;
            })
            .catch(function(error) {
                console.error('Error loading invoices:', error);
                showToast('Error loading invoices', 'error');
                $scope.loading = false;
            });
    };
    
    // Load single invoice
    $scope.loadInvoice = function(id) {
        $scope.loading = true;
        
        InvoiceService.getInvoiceById(id)
            .then(function(response) {
                $scope.invoice = response.data.invoice;
                $scope.loading = false;
            })
            .catch(function(error) {
                console.error('Error loading invoice:', error);
                showToast('Invoice not found', 'error');
                $scope.loading = false;
                $location.path('/invoices');
            });
    };
    
    // Pay invoice
    $scope.payInvoice = function(invoiceId) {
        $location.path('/payment/' + invoiceId);
    };
    
    // Download invoice
    $scope.downloadInvoice = function(invoiceId) {
        // For demo purposes, show a message
        showToast('PDF download feature will be implemented soon', 'info');
    };
    
    // Filter invoices by status
    $scope.filterByStatus = function() {
        if ($scope.statusFilter) {
            InvoiceService.getUserInvoices({ status: $scope.statusFilter })
                .then(function(response) {
                    $scope.invoices = response.data.invoices || [];
                })
                .catch(function(error) {
                    console.error('Error filtering invoices:', error);
                    showToast('Error filtering invoices', 'error');
                });
        } else {
            $scope.loadInvoices();
        }
    };
    
    // Check if invoice is overdue
    $scope.isOverdue = function(dueDate) {
        return new Date(dueDate) < new Date() && new Date(dueDate).toDateString() !== new Date().toDateString();
    };
    
    // Helper functions
    $scope.getPaymentStatusClass = function(status) {
        switch(status) {
            case 'Paid': return 'success';
            case 'Partially Paid': return 'warning';
            case 'Pending': return 'danger';
            case 'Overdue': return 'dark';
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
    
    $scope.formatCurrency = function(amount) {
        return '₹' + (amount || 0).toLocaleString('en-IN');
    };
    
    // Initialize controller
    $scope.init();
}]);