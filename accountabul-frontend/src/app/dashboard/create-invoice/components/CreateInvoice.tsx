/* eslint-disable */
"use client";
import React, { useState, useEffect } from 'react';
import { Formik, Form, Field, FieldArray, ErrorMessage, FormikHelpers } from 'formik';
import * as Yup from 'yup';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Loader2, Plus, Trash2, Download, FileText, Calendar, DollarSign } from 'lucide-react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import { getApiHeaders } from '@/config/api';
import { getUserRoleData, getEffectiveRole, API_BASE_URL, TENANT_ID } from '@/app/auth/useSupabaseAuth';

// Interfaces
interface Service {
  id: string;
  name: string;
  description: string;
  categoryName?: string;
}

interface InvoiceItem {
  description: string;
  quantity: number;
  unit_price: number;
}

interface InvoiceTax {
  tax_name: string;
  tax_amount: number;
}

interface InvoiceFormValues {
  service_id: string;
  buyer_name: string;
  buyer_address: string;
  items: InvoiceItem[];
  taxes: InvoiceTax[];
  due_date: string;
  notes: string;
}

interface InvoiceDetails {
  id: string;
  buyerName: string;
  buyerAddress: string;
  items: {
    description: string;
    quantity: number;
    unitPrice: number;
  }[];
  taxes: {
    taxName: string;
    taxAmount: number;
  }[];
  notes: string;
  dueDate: string;
  vendor: string;
  service: string;
}

// Validation Schema
const validationSchema = Yup.object({
  service_id: Yup.string().required('Please select a service'),
  buyer_name: Yup.string()
    .min(2, 'Buyer name must be at least 2 characters')
    .required('Buyer name is required'),
  buyer_address: Yup.string()
    .min(10, 'Address must be at least 10 characters')
    .required('Buyer address is required'),
  items: Yup.array()
    .of(
      Yup.object().shape({
        description: Yup.string().required('Description is required'),
        quantity: Yup.number()
          .min(1, 'Quantity must be at least 1')
          .required('Quantity is required'),
        unit_price: Yup.number()
          .min(0.01, 'Unit price must be greater than 0')
          .required('Unit price is required'),
      })
    )
    .min(1, 'At least one item is required'),
  taxes: Yup.array()
    .of(
      Yup.object().shape({
        tax_name: Yup.string().required('Tax name is required'),
        tax_amount: Yup.number()
          .min(0, 'Tax amount must be 0 or greater')
          .required('Tax amount is required'),
      })
    ),
  due_date: Yup.date()
    .min(new Date(), 'Due date must be in the future')
    .required('Due date is required'),
  notes: Yup.string(),
});

const CreateInvoice: React.FC = () => {
  const { vendor } = getUserRoleData();
  const effectiveRole = getEffectiveRole();
  
  const [services, setServices] = useState<Service[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [showInvoiceDetails, setShowInvoiceDetails] = useState(false);
  const [invoiceDetails, setInvoiceDetails] = useState<InvoiceDetails | null>(null);
  const [createdInvoiceId, setCreatedInvoiceId] = useState<string | null>(null);

  // Initial form values
  const initialValues: InvoiceFormValues = {
    service_id: '',
    buyer_name: '',
    buyer_address: '',
    items: [{ description: '', quantity: 1, unit_price: 0 }],
    taxes: [{ tax_name: 'GST', tax_amount: 0 }],
    due_date: '',
    notes: '',
  };

  // Check if user has appropriate role
  const hasAccess = effectiveRole === 'vendor';

  useEffect(() => {
    if (hasAccess && vendor?.id) {
      fetchVendorServices();
    }
  }, [hasAccess, vendor?.id]);

  const fetchVendorServices = async () => {
    if (!vendor?.id) return;

    setIsLoading(true);
    try {
      const headers = await getApiHeaders();
      const response = await fetch(
        `${API_BASE_URL}/services/?tenant_id=${TENANT_ID}&vendor_id=${vendor.id}`,
        { headers }
      );

      if (!response.ok) {
        throw new Error(`Error: ${response.status}`);
      }

      const data = await response.json();
      setServices(data.data.results || []);
    } catch (error) {
      console.error('Failed to fetch services:', error);
      toast.error('Error fetching services', {
        description: 'Could not load your services. Please try again later.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (
    values: InvoiceFormValues,
    { resetForm }: FormikHelpers<InvoiceFormValues>
  ) => {
    if (!vendor?.id) {
      toast.error('Error', {
        description: 'Vendor ID not found',
      });
      return;
    }

    setIsCreating(true);
    try {
      const headers = await getApiHeaders();
      const response = await fetch(
        `${API_BASE_URL}/invoices/?tenant_id=${TENANT_ID}`,
        {
          method: 'POST',
          headers,
          body: JSON.stringify({
            vendor_id: vendor.id,
            buyer_name: values.buyer_name,
            buyer_address: values.buyer_address,
            service_id: values.service_id,
            items: values.items,
            taxes: values.taxes,
            due_date: values.due_date,
            notes: values.notes,
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to create invoice');
      }

      const responseData = await response.json();
      const invoiceId = responseData.data.invoiceId;

      toast.success('Invoice created successfully!', {
        description: 'Your invoice has been generated.',
      });

      setCreatedInvoiceId(invoiceId);
      
      // Fetch invoice details
      await fetchInvoiceDetails(invoiceId);
      
      resetForm();
    } catch (error) {
      console.error('Failed to create invoice:', error);
      toast.error('Error creating invoice', {
        description:
          error instanceof Error
            ? error.message
            : 'An unexpected error occurred',
      });
    } finally {
      setIsCreating(false);
    }
  };

  const fetchInvoiceDetails = async (invoiceId: string) => {
    try {
      const headers = await getApiHeaders();
      const response = await fetch(
        `${API_BASE_URL}/invoices/${invoiceId}/details/?tenant_id=${TENANT_ID}`,
        { headers }
      );

      if (!response.ok) {
        throw new Error(`Error: ${response.status}`);
      }

      const data = await response.json();
      setInvoiceDetails(data.data);
      setShowInvoiceDetails(true);
    } catch (error) {
      console.error('Failed to fetch invoice details:', error);
      toast.error('Error fetching invoice details');
    }
  };

  const downloadInvoicePDF = async () => {
    if (!createdInvoiceId) return;

    setIsDownloading(true);
    try {
      const headers = await getApiHeaders();
      const response = await fetch(
        `${API_BASE_URL}/invoices/${createdInvoiceId}/download_pdf/?tenant_id=${TENANT_ID}`,
        { headers }
      );

      if (!response.ok) {
        throw new Error(`Error: ${response.status}`);
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = `invoice-${createdInvoiceId}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast.success('Invoice downloaded successfully!');
    } catch (error) {
      console.error('Failed to download invoice:', error);
      toast.error('Error downloading invoice');
    } finally {
      setIsDownloading(false);
    }
  };

  const calculateSubtotal = (items: InvoiceItem[] | InvoiceDetails['items']): number => {
    return items.reduce((sum, item) => {
      const price = 'unit_price' in item ? Number(item.unit_price) || 0 : Number(item.unitPrice) || 0;
      const quantity = Number(item.quantity) || 0;
      return sum + (quantity * price);
    }, 0);
  };

  const calculateTotalTax = (taxes: InvoiceTax[] | InvoiceDetails['taxes']): number => {
    return taxes.reduce((sum, tax) => {
      const amount = 'tax_amount' in tax ? Number(tax.tax_amount) || 0 : Number(tax.taxAmount) || 0;
      return sum + amount;
    }, 0);
  };

  const calculateTotal = (items: InvoiceItem[] | InvoiceDetails['items'], taxes: InvoiceTax[] | InvoiceDetails['taxes']): number => {
    return calculateSubtotal(items) + calculateTotalTax(taxes);
  };

  if (!hasAccess) {
    return (
      <Card className="w-full max-w-4xl mx-auto mt-8">
        <CardHeader>
          <CardTitle>Access Denied</CardTitle>
          <CardDescription>
            You need vendor privileges to access this page.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4 space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Create Invoice</h1>
          <p className="text-muted-foreground">Generate invoices for your services</p>
        </div>
      </div>

      {/* Invoice Creation Form */}
      <Card>
        <CardHeader>
          <CardTitle>Invoice Information</CardTitle>
          <CardDescription>
            Fill in the details to create a new invoice
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center items-center p-8">
              <Loader2 className="h-8 w-8 animate-spin mr-2" />
              <span>Loading services...</span>
            </div>
          ) : (
            <Formik
              initialValues={initialValues}
              validationSchema={validationSchema}
              onSubmit={handleSubmit}
            >
              {({ values, setFieldValue }) => (
                <Form className="space-y-6">
                  {/* Service Selection */}
                  <div className="space-y-2">
                    <Label htmlFor="service_id">Select Service *</Label>
                    <Field name="service_id">
                      {({ field }: any) => (
                        <Select
                          value={field.value}
                          onValueChange={(value) => setFieldValue('service_id', value)}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Choose a service" />
                          </SelectTrigger>
                          <SelectContent>
                            {services.map((service) => (
                              <SelectItem key={service.id} value={service.id}>
                                {service.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    </Field>
                    <ErrorMessage name="service_id" component="div" className="text-sm text-red-500" />
                  </div>

                  {/* Buyer Information */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="buyer_name">Buyer Name *</Label>
                      <Field
                        as={Input}
                        id="buyer_name"
                        name="buyer_name"
                        placeholder="Enter buyer's name"
                      />
                      <ErrorMessage name="buyer_name" component="div" className="text-sm text-red-500" />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="due_date">Due Date *</Label>
                      <Field
                        as={Input}
                        id="due_date"
                        name="due_date"
                        type="date"
                      />
                      <ErrorMessage name="due_date" component="div" className="text-sm text-red-500" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="buyer_address">Buyer Address *</Label>
                    <Field
                      as={Textarea}
                      id="buyer_address"
                      name="buyer_address"
                      placeholder="Enter buyer's address"
                      className="min-h-20"
                    />
                    <ErrorMessage name="buyer_address" component="div" className="text-sm text-red-500" />
                  </div>

                  {/* Items Section */}
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <Label className="text-base font-semibold">Invoice Items *</Label>
                      <Badge variant="secondary">
                        Subtotal: ${calculateSubtotal(values.items).toFixed(2)}
                      </Badge>
                    </div>
                    
                    <FieldArray name="items">
                      {({ push, remove }) => (
                        <div className="space-y-3">
                          {values.items.map((item, index) => (
                            <motion.div
                              key={index}
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              className="grid grid-cols-1 md:grid-cols-12 gap-3 p-4 bg-muted/50 rounded-lg"
                            >
                              <div className="md:col-span-5">
                                <Label className="text-xs">Description</Label>
                                <Field
                                  as={Input}
                                  name={`items.${index}.description`}
                                  placeholder="Item description"
                                />
                                <ErrorMessage 
                                  name={`items.${index}.description`} 
                                  component="div" 
                                  className="text-xs text-red-500" 
                                />
                              </div>

                              <div className="md:col-span-2">
                                <Label className="text-xs">Quantity</Label>
                                <Field
                                  as={Input}
                                  name={`items.${index}.quantity`}
                                  type="number"
                                  min="1"
                                  placeholder="1"
                                />
                                <ErrorMessage 
                                  name={`items.${index}.quantity`} 
                                  component="div" 
                                  className="text-xs text-red-500" 
                                />
                              </div>

                              <div className="md:col-span-3">
                                <Label className="text-xs">Unit Price ($)</Label>
                                <Field
                                  as={Input}
                                  name={`items.${index}.unit_price`}
                                  type="number"
                                  min="0"
                                  step="0.01"
                                  placeholder="0.00"
                                />
                                <ErrorMessage 
                                  name={`items.${index}.unit_price`} 
                                  component="div" 
                                  className="text-xs text-red-500" 
                                />
                              </div>

                              <div className="md:col-span-1 flex items-end">
                                <Badge variant="outline" className="text-xs">
                                  ${(item.quantity * item.unit_price).toFixed(2)}
                                </Badge>
                              </div>

                              <div className="md:col-span-1 flex items-end">
                                {values.items.length > 1 && (
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => remove(index)}
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                )}
                              </div>
                            </motion.div>
                          ))}
                          
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => push({ description: '', quantity: 1, unit_price: 0 })}
                            className="w-full flex items-center gap-2"
                          >
                            <Plus className="h-4 w-4" />
                            Add Item
                          </Button>
                        </div>
                      )}
                    </FieldArray>
                  </div>

                  {/* Taxes Section */}
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <Label className="text-base font-semibold">Taxes</Label>
                      <Badge variant="secondary">
                        Tax Total: ${calculateTotalTax(values.taxes).toFixed(2)}
                      </Badge>
                    </div>
                    
                    <FieldArray name="taxes">
                      {({ push, remove }) => (
                        <div className="space-y-3">
                          {values.taxes.map((tax, index) => (
                            <motion.div
                              key={index}
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              className="grid grid-cols-1 md:grid-cols-3 gap-3 p-4 bg-muted/50 rounded-lg"
                            >
                              <div>
                                <Label className="text-xs">Tax Name</Label>
                                <Field
                                  as={Input}
                                  name={`taxes.${index}.tax_name`}
                                  placeholder="Tax name (e.g., GST)"
                                />
                                <ErrorMessage 
                                  name={`taxes.${index}.tax_name`} 
                                  component="div" 
                                  className="text-xs text-red-500" 
                                />
                              </div>

                              <div>
                                <Label className="text-xs">Tax Amount ($)</Label>
                                <Field
                                  as={Input}
                                  name={`taxes.${index}.tax_amount`}
                                  type="number"
                                  min="0"
                                  step="0.01"
                                  placeholder="0.00"
                                />
                                <ErrorMessage 
                                  name={`taxes.${index}.tax_amount`} 
                                  component="div" 
                                  className="text-xs text-red-500" 
                                />
                              </div>

                              <div className="flex items-end">
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={() => remove(index)}
                                  disabled={values.taxes.length <= 1}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </motion.div>
                          ))}
                          
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => push({ tax_name: '', tax_amount: 0 })}
                            className="w-full flex items-center gap-2"
                          >
                            <Plus className="h-4 w-4" />
                            Add Tax
                          </Button>
                        </div>
                      )}
                    </FieldArray>
                  </div>

                  {/* Notes */}
                  <div className="space-y-2">
                    <Label htmlFor="notes">Notes (Optional)</Label>
                    <Field
                      as={Textarea}
                      id="notes"
                      name="notes"
                      placeholder="Additional notes or payment terms"
                      className="min-h-20"
                    />
                  </div>

                  {/* Total Display */}
                  <div className="bg-primary/5 p-4 rounded-lg">
                    <div className="flex justify-between items-center text-lg font-bold">
                      <span>Total Invoice Amount</span>
                      <span className="flex items-center gap-2 text-primary">
                        <DollarSign className="h-5 w-5" />
                        ${calculateTotal(values.items, values.taxes).toFixed(2)}
                      </span>
                    </div>
                  </div>

                  {/* Submit Button */}
                  <Button
                    type="submit"
                    disabled={isCreating}
                    className="w-full flex items-center gap-2"
                    size="lg"
                  >
                    {isCreating ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <FileText className="h-5 w-5" />
                    )}
                    {isCreating ? 'Creating Invoice...' : 'Create Invoice'}
                  </Button>
                </Form>
              )}
            </Formik>
          )}
        </CardContent>
      </Card>

      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Recent Invoices</h1>
        </div>
        {createdInvoiceId && (
          <Button
            onClick={() => setShowInvoiceDetails(!showInvoiceDetails)}
            variant="outline"
            className="flex items-center gap-2"
          >
            <FileText size={16} />
            {showInvoiceDetails ? 'Hide Details' : 'View Invoice'}
          </Button>
        )}
      </div>
      {/* Invoice Details Display */}
      <AnimatePresence>
        {showInvoiceDetails && invoiceDetails && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    Invoice Details
                  </CardTitle>
                  <CardDescription>Invoice ID: {invoiceDetails.id}</CardDescription>
                </div>
                <Button
                  onClick={downloadInvoicePDF}
                  disabled={isDownloading}
                  className="flex items-center gap-2"
                >
                  {isDownloading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Download className="h-4 w-4" />
                  )}
                  Download PDF
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label className="font-semibold">Buyer Information</Label>
                    <p className="font-medium">{invoiceDetails.buyerName}</p>
                    <p className="text-sm text-muted-foreground">{invoiceDetails.buyerAddress}</p>
                  </div>
                  <div>
                    <Label className="font-semibold">Due Date</Label>
                    <p className="flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      {new Date(invoiceDetails.dueDate).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <Separator />

                <div>
                  <Label className="font-semibold">Items</Label>
                  <div className="space-y-2 mt-2">
                    {invoiceDetails.items.map((item, index) => (
                      <div key={index} className="flex justify-between items-center p-3 bg-muted rounded-lg">
                        <div>
                          <p className="font-medium">{item.description}</p>
                          <p className="text-sm text-muted-foreground">
                            Qty: {item.quantity} × ${item.unitPrice.toFixed(2)}
                          </p>
                        </div>
                        <p className="font-semibold">${(item.quantity * item.unitPrice).toFixed(2)}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {invoiceDetails.taxes.length > 0 && (
                  <div>
                    <Label className="font-semibold">Taxes</Label>
                    <div className="space-y-2 mt-2">
                      {invoiceDetails.taxes.map((tax, index) => (
                        <div key={index} className="flex justify-between items-center">
                          <span>{tax.taxName}</span>
                          <span>${tax.taxAmount.toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <Separator />

                <div className="flex justify-between items-center text-lg font-bold">
                  <span>Total Amount</span>
                  <span className="flex items-center gap-2">
                    <DollarSign className="h-5 w-5" />
                    ${calculateTotal(invoiceDetails.items, invoiceDetails.taxes).toFixed(2)}
                  </span>
                </div>

                {invoiceDetails.notes && (
                  <div>
                    <Label className="font-semibold">Notes</Label>
                    <p className="text-sm text-muted-foreground mt-1">{invoiceDetails.notes}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CreateInvoice;