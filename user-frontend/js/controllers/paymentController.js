angular.module('vehicleServiceApp')
.controller('PaymentController', ['$scope', '$routeParams', '$location', 'InvoiceService', function($scope, $routeParams, $location, InvoiceService) {
    $scope.invoice = null;
    $scope.loading = true;
    $scope.invoiceId = $routeParams.invoiceId;
    $scope.paymentData = {
        amount: 0,
        paymentMethod: '',
        note: ''
    };
    
    // Initialize
    $scope.init = function() {
        $scope.loadInvoice();
    };
    
    // Load invoice details
    $scope.loadInvoice = function() {
        $scope.loading = true;
        
        InvoiceService.getInvoiceById($scope.invoiceId)
            .then(function(response) {
                $scope.invoice = response.data.invoice;
                $scope.paymentData.amount = $scope.invoice.totalAmount - $scope.invoice.paidAmount;
                $scope.loading = false;
            })
            .catch(function(error) {
                console.error('Error loading invoice:', error);
                showToast('Error loading invoice', 'error');
                $scope.loading = false;
                $location.path('/invoices');
            });
    };
    
    // Process payment
    $scope.processPayment = function() {
        if ($scope.paymentData.amount <= 0 || $scope.paymentData.amount > ($scope.invoice.totalAmount - $scope.invoice.paidAmount)) {
            showToast('Invalid payment amount', 'error');
            return;
        }
        
        $scope.loading = true;
        
        // Simulate payment gateway transaction ID
        const gatewayTransactionId = 'TXN_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
        
        const paymentPayload = {
            amount: $scope.paymentData.amount,
            paymentMethod: $scope.paymentData.paymentMethod,
            gatewayTransactionId: gatewayTransactionId,
            note: $scope.paymentData.note
        };
        
        InvoiceService.processPayment($scope.invoiceId, paymentPayload)
            .then(function(response) {
                showToast('Payment processed successfully!', 'success');
                $scope.loading = false;
                
                // Redirect to invoice view with success message
                setTimeout(function() {
                    $location.path('/invoices/view/' + $scope.invoiceId);
                    $scope.$apply();
                }, 1500);
            })
            .catch(function(error) {
                console.error('Payment processing error:', error);
                showToast(error.data?.message || 'Payment processing failed', 'error');
                $scope.loading = false;
            });
    };
    
    // Helper functions
    $scope.formatCurrency = function(amount) {
        return '₹' + (amount || 0).toLocaleString('en-IN');
    };
    
    // Format card number input
    $scope.formatCardNumber = function() {
        if ($scope.paymentData.cardNumber) {
            $scope.paymentData.cardNumber = $scope.paymentData.cardNumber
                .replace(/\s/g, '')
                .replace(/(.{4})/g, '$1 ')
                .trim();
        }
    };
    
    // Format expiry date input
    $scope.formatExpiryDate = function() {
        if ($scope.paymentData.expiryDate) {
            $scope.paymentData.expiryDate = $scope.paymentData.expiryDate
                .replace(/\D/g, '')
                .replace(/(\d{2})(\d)/, '$1/$2');
        }
    };
    
    // Watch for card number changes
    $scope.$watch('paymentData.cardNumber', function(newVal) {
        if (newVal) {
            $scope.formatCardNumber();
        }
    });
    
    // Watch for expiry date changes
    $scope.$watch('paymentData.expiryDate', function(newVal) {
        if (newVal) {
            $scope.formatExpiryDate();
        }
    });
    
    // Initialize controller
    $scope.init();
}]);