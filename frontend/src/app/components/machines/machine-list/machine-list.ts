import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MachineService } from '../../../services/machine.service';
import { AuthService } from '../../../services/auth.service';
import { Machine } from '../../../services/machine';


// PrimeNG
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService } from 'primeng/api';

@Component({
  selector: 'app-machine-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TableModule,
    ButtonModule,
    DialogModule,
    InputTextModule,
    InputNumberModule,
    CardModule,
    TagModule,
    ConfirmDialogModule
  ],
  templateUrl: './machine-list.html',
  styleUrl: './machine-list.css'
})
export class MachineList implements OnInit {
  machines = signal<Machine[]>([]);
  displayDialog = false;
  
  machine: Partial<Machine> = {
    brand: '',
    name: '',
    type: '',
    powerWatts: 0,
    weightKg: 0,
    securityDeposit: 0,
    dailyFee: 0
  };
  isEdit = false;

  constructor(
    private machineService: MachineService,
    private confirmationService: ConfirmationService,
    public authService: AuthService
  ) {}

  ngOnInit() {
    this.loadMachines();
  }

  loadMachines() {
    this.machineService.getMachines().subscribe(data => {
      this.machines.set(data);
    });
  }

  showDialog(editMachine?: Machine) {
    if (editMachine) {
      this.machine = { ...editMachine };
      this.isEdit = true;
    } else {
      this.resetForm();
      this.isEdit = false;
    }
    this.displayDialog = true;
  }

  saveMachine() {
    if (this.isEdit && this.machine.id) {
      this.machineService.updateMachine(this.machine.id, this.machine as Machine).subscribe(() => {
        this.finishSave();
      });
    } else {
      this.machineService.createMachine(this.machine as Machine).subscribe(() => {
        this.finishSave();
      });
    }
  }

  finishSave() {
    this.displayDialog = false;
    this.loadMachines();
    this.resetForm();
  }

  deleteMachine(id: string) {
    this.confirmationService.confirm({
      message: 'Biztosan törölni szeretné ezt a gépet?',
      header: 'Megerősítés',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Igen',
      rejectLabel: 'Mégse',
      acceptButtonStyleClass: 'p-button-danger',
      rejectButtonStyleClass: 'p-button-secondary p-button-text',
      accept: () => {
        this.machineService.deleteMachine(id).subscribe(() => {
          this.loadMachines();
        });
      }
    });
  }

  resetForm() {
    this.machine = {
      brand: '',
      name: '',
      type: '',
      powerWatts: 0,
      weightKg: 0,
      securityDeposit: 0,
      dailyFee: 0
    };
  }
}
