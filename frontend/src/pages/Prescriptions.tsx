import { useState } from 'react';
import { format } from 'date-fns';
import { Save, Eye, Calendar, Stethoscope, ClipboardList } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { AppLayout } from '@/components/layout/AppLayout';
import { CustomerSelector } from '@/components/prescription/CustomerSelector';
import { PrescriptionTable } from '@/components/prescription/PrescriptionTable';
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

  const handleSave = async () => {
    if (!selectedCustomer) {
      toast({
        title: 'Error',
        description: 'Please select a customer first',
        variant: 'destructive',
      });
      return;
    }

    try {
      const newPrescription: Prescription = {
        id: Date.now().toString(),
        customerId: selectedCustomer.id,
        documentNo: `RX-${format(new Date(), 'yyyy')}-${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`,
        date: testDate as any, // Send as string YYYY-MM-DD to match MySQL DATE format
        reasonForVisit,
        doctor,
        rightEye,
        leftEye,
        remarks,
      };

      await addPrescription(newPrescription);

      toast({
        title: 'Prescription Saved',
        description: `Document ${newPrescription.documentNo} has been saved successfully.`,
      });

      // Reset form
      setRightEye(emptyEyeValues);
      setLeftEye(emptyEyeValues);
      setReasonForVisit('');
      setRemarks('');
      setDoctor('');
    } catch (error) {
      console.error('Failed to save prescription:', error);
      toast({
        title: 'Save Failed',
        description: error instanceof Error ? error.message : 'Failed to save prescription. Please try again.',
        variant: 'destructive',
      });
    }
  };



  return (
    <AppLayout>
      <div className="flex flex-col h-[calc(100vh-2rem)] gap-6 animate-fade-in-up">
        {/* Header */}
        <div className="flex-none flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-foreground">Eye Test & <span className="text-primary">Prescription</span></h1>
              <p className="text-muted-foreground mt-1 text-lg">Record and manage eye prescriptions digitally</p>
            </div>
          </div>
          <Button onClick={handleSave} size="lg" className="gap-2 gradient-primary hover:opacity-90 shadow-[0_0_20px_rgba(0,255,255,0.3)] border-0 text-white dark:text-black font-semibold">
            <Save className="h-4 w-4" />
            Save Prescription
          </Button>
        </div>

        <div className="grid gap-6 lg:grid-cols-12 flex-1 min-h-0">
          {/* Left Column - Customer & Visit Info */}
          <div className="lg:col-span-4 flex flex-col gap-6 h-full overflow-y-auto custom-scrollbar pr-2">

            {/* Customer Selection */}
            <div className="glass-panel rounded-xl relative z-20">
              <div className="p-4 border-b border-border bg-muted/10 flex items-center gap-2">
                <ClipboardList className="h-4 w-4 text-primary" />
                <span className="font-medium text-foreground">Customer Selection</span>
              </div>
              <div className="p-4">
                <CustomerSelector onSelect={setSelectedCustomer} />
              </div>
            </div>

            {/* Visit Information */}
            <div className="glass-panel p-6 rounded-xl space-y-4">
              <div className="flex items-center gap-2 mb-2 text-primary font-medium">
                <Calendar className="h-4 w-4" />
                Visit Information
              </div>

              <div className="space-y-2">
                <Label htmlFor="test-date" className="text-sm font-medium text-foreground/80">Eye Test Date</Label>
                <Input
                  id="test-date"
                  type="date"
                  value={testDate}
                  onChange={(e) => setTestDate(e.target.value)}
                  className="h-11 bg-background/50 border-input text-foreground focus:border-primary/50"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="reason" className="text-sm font-medium text-foreground/80">Reason for Visit</Label>
                <Input
                  id="reason"
                  placeholder="e.g., Routine checkup, Vision change..."
                  value={reasonForVisit}
                  onChange={(e) => setReasonForVisit(e.target.value)}
                  className="h-11 bg-background/50 border-input text-foreground placeholder:text-muted-foreground focus:border-primary/50"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="doctor" className="text-sm font-medium text-foreground/80 flex items-center gap-2">
                  <Stethoscope className="h-3.5 w-3.5 text-primary" />
                  Doctor / Optometrist
                </Label>
                <Input
                  id="doctor"
                  placeholder="Dr. Name"
                  value={doctor}
                  onChange={(e) => setDoctor(e.target.value)}
                  className="h-11 bg-background/50 border-input text-foreground placeholder:text-muted-foreground focus:border-primary/50"
                />
              </div>
            </div>
          </div>

          {/* Middle & Right Column - Prescription Details */}
          <div className="lg:col-span-8 flex flex-col gap-6 h-full overflow-y-auto custom-scrollbar animate-slide-up pr-2" style={{ animationDelay: '100ms' }}>
            <div className="glass-panel p-6 rounded-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-[80px] pointer-events-none" />

              <div className="flex items-center gap-4 border-b border-border pb-6 mb-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 border border-primary/20 shadow-[0_0_15px_rgba(0,255,255,0.2)]">
                  <Eye className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-foreground">Prescription Details</h2>
                  <p className="text-sm text-muted-foreground">Enter the eye measurements for both eyes</p>
                </div>
              </div>

              <div className="space-y-8">
                <PrescriptionTable
                  rightEye={rightEye}
                  leftEye={leftEye}
                  onRightEyeChange={setRightEye}
                  onLeftEyeChange={setLeftEye}
                />
              </div>

              <div className="mt-6 pt-6 border-t border-border/50">
                <Label htmlFor="remarks" className="text-sm font-medium text-foreground/80 mb-3 flex items-center gap-2">
                  <div className="h-6 w-6 rounded-md bg-primary/10 flex items-center justify-center">
                    <ClipboardList className="h-3.5 w-3.5 text-primary" />
                  </div>
                  Remarks / Notes
                </Label>
                <Textarea
                  id="remarks"
                  placeholder="Add any additional notes, observations, or special instructions here..."
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  className="min-h-[100px] resize-none bg-background/30 border-border/50 text-foreground placeholder:text-muted-foreground/70 focus:bg-background/50 focus:border-primary/50 transition-all duration-300 rounded-xl"
                />
              </div>
            </div>

            {/* Prescription History */}
            {selectedCustomer && (
              <div className="animate-fade-in pb-6">
                <PrescriptionHistory prescriptions={customerPrescriptions} />
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
