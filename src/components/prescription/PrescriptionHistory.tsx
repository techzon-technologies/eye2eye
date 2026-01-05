import { format } from 'date-fns';
import { ArrowRight, FileText, Clock, Stethoscope } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Prescription } from '@/types/optical';
import { useNavigate } from 'react-router-dom';
import { useOptical } from '@/contexts/OpticalContext';

interface PrescriptionHistoryProps {
  prescriptions: Prescription[];
}

export function PrescriptionHistory({ prescriptions }: PrescriptionHistoryProps) {
  const navigate = useNavigate();
  const { setSelectedPrescription } = useOptical();

  const handleUsePrescription = (prescription: Prescription) => {
    setSelectedPrescription(prescription);
    navigate('/sales');
  };

  if (prescriptions.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-16">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
            <FileText className="h-8 w-8 text-muted-foreground" />
          </div>
          <p className="mt-4 text-lg font-medium text-muted-foreground">No prescription history</p>
          <p className="text-sm text-muted-foreground">Prescriptions will appear here once saved</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden">
      <CardHeader className="border-b border-border bg-gradient-to-r from-muted/50 to-transparent">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <Clock className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-base font-semibold">Prescription History</CardTitle>
              <p className="text-xs text-muted-foreground">{prescriptions.length} record(s) found</p>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/30 hover:bg-muted/30">
              <TableHead className="font-semibold">Date</TableHead>
              <TableHead className="font-semibold">Doc No</TableHead>
              <TableHead className="font-semibold">Doctor</TableHead>
              <TableHead className="font-semibold">Right Eye (OD)</TableHead>
              <TableHead className="font-semibold">Left Eye (OS)</TableHead>
              <TableHead className="text-right font-semibold">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {prescriptions.map((rx, index) => (
              <TableRow key={rx.id} className="hover:bg-accent/50 animate-fade-in" style={{ animationDelay: `${index * 50}ms` }}>
                <TableCell>
                  <div className="space-y-0.5">
                    <p className="font-medium">{format(new Date(rx.date), 'dd MMM yyyy')}</p>
                    <p className="text-xs text-muted-foreground">{format(new Date(rx.date), 'EEEE')}</p>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className="font-mono text-xs">
                    {rx.documentNo}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Stethoscope className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="text-sm">{rx.doctor}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="font-mono text-sm bg-primary/5 rounded px-2 py-1 inline-block">
                    {rx.rightEye.sph} / {rx.rightEye.cyl} × {rx.rightEye.axis}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="font-mono text-sm bg-success/5 rounded px-2 py-1 inline-block">
                    {rx.leftEye.sph} / {rx.leftEye.cyl} × {rx.leftEye.axis}
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  <Button
                    size="sm"
                    onClick={() => handleUsePrescription(rx)}
                    className="gap-1.5 gradient-primary hover:opacity-90 transition-opacity"
                  >
                    Use for Sale
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
