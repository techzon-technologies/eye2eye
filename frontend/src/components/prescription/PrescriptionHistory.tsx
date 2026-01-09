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
    <div className="glass-panel overflow-hidden rounded-xl">
      <div className="p-4 bg-muted/10 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 border border-primary/20">
            <Clock className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h3 className="text-base font-bold text-foreground">Prescription History</h3>
            <p className="text-xs text-muted-foreground">{prescriptions.length} record(s) found</p>
          </div>
        </div>
      </div>
      <div className="border-t border-border/50">
        <Table>
          <TableHeader className="bg-muted/20">
            <TableRow className="border-border/50 hover:bg-muted/20">
              <TableHead className="font-bold text-muted-foreground w-[120px]">Date</TableHead>
              <TableHead className="font-bold text-muted-foreground">Doc No</TableHead>
              <TableHead className="font-bold text-muted-foreground">Doctor</TableHead>
              <TableHead className="font-bold text-muted-foreground text-center">Right Eye (OD)</TableHead>
              <TableHead className="font-bold text-muted-foreground text-center">Left Eye (OS)</TableHead>
              <TableHead className="text-right font-bold text-muted-foreground w-[120px]">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {prescriptions.map((rx, index) => (
              <TableRow key={rx.id} className="border-border/50 hover:bg-muted/30 transition-colors">
                <TableCell className="font-medium">
                  <div>{format(new Date(rx.date), 'dd MMM yyyy')}</div>
                  <div className="text-[10px] text-muted-foreground uppercase tracking-wide">{format(new Date(rx.date), 'EEEE')}</div>
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className="font-mono text-[10px] text-muted-foreground border-border/50 bg-background/50">
                    {rx.documentNo}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2 text-sm">
                    <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                      <Stethoscope className="h-3 w-3" />
                    </div>
                    <span>{rx.doctor}</span>
                  </div>
                </TableCell>
                <TableCell className="text-center">
                  <div className="font-mono text-xs text-foreground bg-background/30 rounded-md px-2 py-1.5 border border-border/50 inline-block min-w-[120px]">
                    <span className="text-primary">{rx.rightEye.sph}</span> <span className="text-muted-foreground">/</span> {rx.rightEye.cyl} <span className="text-muted-foreground">×</span> {rx.rightEye.axis}
                  </div>
                </TableCell>
                <TableCell className="text-center">
                  <div className="font-mono text-xs text-foreground bg-background/30 rounded-md px-2 py-1.5 border border-border/50 inline-block min-w-[120px]">
                    <span className="text-secondary">{rx.leftEye.sph}</span> <span className="text-muted-foreground">/</span> {rx.leftEye.cyl} <span className="text-muted-foreground">×</span> {rx.leftEye.axis}
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleUsePrescription(rx)}
                    className="h-8 text-xs hover:bg-primary/10 hover:text-primary gap-1"
                  >
                    Use <ArrowRight className="h-3 w-3" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
