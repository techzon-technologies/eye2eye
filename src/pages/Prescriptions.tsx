import { useState } from 'react';
import { format } from 'date-fns';
import { Save, Eye, Calendar, Stethoscope, ClipboardList } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { AppLayout } from '@/components/layout/AppLayout';
import { CustomerSelector } from '@/components/prescription/CustomerSelector';
import { EyeInputFields } from '@/components/prescription/EyeInputFields';
import { PrescriptionHistory } from '@/components/prescription/PrescriptionHistory';
import { useOptical } from '@/contexts/OpticalContext';
import { EyePrescription, Prescription } from '@/types/optical';

const emptyEyeValues: EyePrescription = {
  sph: '',
  cyl: '',
  axis: '',
  add: '',
  ipd: '',
};

export default function Prescriptions() {
  const { toast } = useToast();
  const {
    selectedCustomer,
    setSelectedCustomer,
    addPrescription,
    getCustomerPrescriptions,
  } = useOptical();

  const [testDate, setTestDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [reasonForVisit, setReasonForVisit] = useState('');
  const [doctor, setDoctor] = useState('');
  const [rightEye, setRightEye] = useState<EyePrescription>(emptyEyeValues);
  const [leftEye, setLeftEye] = useState<EyePrescription>(emptyEyeValues);
  const [remarks, setRemarks] = useState('');

  const customerPrescriptions = selectedCustomer
    ? getCustomerPrescriptions(selectedCustomer.id)
    : [];

  const handleSave = () => {
    if (!selectedCustomer) {
      toast({
        title: 'Error',
        description: 'Please select a customer first',
        variant: 'destructive',
      });
      return;
    }

    const newPrescription: Prescription = {
      id: Date.now().toString(),
      customerId: selectedCustomer.id,
      documentNo: `RX-${format(new Date(), 'yyyy')}-${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`,
      date: new Date(testDate),
      reasonForVisit,
      doctor,
      rightEye,
      leftEye,
      remarks,
    };

    addPrescription(newPrescription);

    toast({
      title: 'Prescription Saved',
      description: `Document ${newPrescription.documentNo} has been saved successfully.`,
    });

    // Reset form
    setRightEye(emptyEyeValues);
    setLeftEye(emptyEyeValues);
    setReasonForVisit('');
    setRemarks('');
  };

  const copyRightToLeft = () => setLeftEye({ ...rightEye });
  const copyLeftToRight = () => setRightEye({ ...leftEye });

  return (
    <AppLayout>
      <div className="p-6 lg:p-8 max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="animate-fade-in">
            <h1 className="text-2xl lg:text-3xl font-bold text-foreground">Eye Test & Prescription</h1>
            <p className="text-muted-foreground mt-1">Record and manage eye prescriptions digitally</p>
          </div>
          <Button onClick={handleSave} size="lg" className="gap-2 gradient-primary hover:opacity-90 transition-opacity shadow-lg animate-fade-in">
            <Save className="h-4 w-4" />
            Save Prescription
          </Button>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Left Column - Customer & Visit Info */}
          <div className="space-y-6 animate-slide-up">
            <Card className="overflow-hidden">
              <CardHeader className="bg-gradient-to-r from-primary/5 to-transparent">
                <CardTitle className="text-base flex items-center gap-2">
                  <ClipboardList className="h-4 w-4 text-primary" />
                  Customer Selection
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4">
                <CustomerSelector onSelect={setSelectedCustomer} />
              </CardContent>
            </Card>

            <Card className="overflow-hidden">
              <CardHeader className="bg-gradient-to-r from-primary/5 to-transparent">
                <CardTitle className="text-base flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-primary" />
                  Visit Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label htmlFor="test-date" className="text-sm font-medium">Eye Test Date</Label>
                  <Input
                    id="test-date"
                    type="date"
                    value={testDate}
                    onChange={(e) => setTestDate(e.target.value)}
                    className="h-11"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="reason" className="text-sm font-medium">Reason for Visit</Label>
                  <Input
                    id="reason"
                    placeholder="e.g., Routine checkup, Vision change..."
                    value={reasonForVisit}
                    onChange={(e) => setReasonForVisit(e.target.value)}
                    className="h-11"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="doctor" className="text-sm font-medium flex items-center gap-2">
                    <Stethoscope className="h-3.5 w-3.5 text-muted-foreground" />
                    Doctor / Optometrist
                  </Label>
                  <Input
                    id="doctor"
                    placeholder="Dr. Name"
                    value={doctor}
                    onChange={(e) => setDoctor(e.target.value)}
                    className="h-11"
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Middle & Right Column - Prescription Details */}
          <div className="space-y-6 lg:col-span-2 animate-slide-up" style={{ animationDelay: '100ms' }}>
            <div className="flex items-center gap-4 border-b border-border pb-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl gradient-primary shadow-lg">
                <Eye className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-foreground">Prescription Details</h2>
                <p className="text-sm text-muted-foreground">Enter the eye measurements for both eyes</p>
              </div>
            </div>

            <div className="space-y-4">
              <EyeInputFields 
                eye="right" 
                values={rightEye} 
                onChange={setRightEye}
                otherEyeValues={leftEye}
                onCopyFromOther={copyLeftToRight}
              />
              <EyeInputFields 
                eye="left" 
                values={leftEye} 
                onChange={setLeftEye}
                otherEyeValues={rightEye}
                onCopyFromOther={copyRightToLeft}
              />
            </div>

            <Card>
              <CardContent className="pt-6">
                <Label htmlFor="remarks" className="text-sm font-medium">Remarks / Notes</Label>
                <Textarea
                  id="remarks"
                  placeholder="Additional notes about the prescription, recommendations, etc..."
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  className="mt-2 min-h-[100px] resize-none"
                />
              </CardContent>
            </Card>

            {/* Prescription History */}
            {selectedCustomer && (
              <div className="mt-8 animate-fade-in">
                <PrescriptionHistory prescriptions={customerPrescriptions} />
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
