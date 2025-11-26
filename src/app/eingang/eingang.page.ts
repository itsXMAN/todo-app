import { Component, OnInit } from '@angular/core';
import { Task } from '../models/task.model';
import { TaskService } from '../services/task.service';
import { ModalController, AlertController, PopoverController } from '@ionic/angular';
import { TaskModalComponent } from '../task-modal/task-modal.component';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';

@Component({
  selector: 'app-eingang',
  templateUrl: './eingang.page.html',
  styleUrls: ['./eingang.page.scss'],
  standalone: false
})
export class EingangPage implements OnInit {
  tasks$: Observable<Task[]> = of([]);

  constructor(
    private taskService: TaskService,
    private modalController: ModalController,
    private alertController: AlertController,
    private popoverController: PopoverController
  ) { }

  ngOnInit() {
    this.tasks$ = this.taskService.getTasks().pipe(
      map(tasks => tasks.filter(t => t.status === 'eingang'))
    );
  }

  async openModal(task?: Task) {
    const modal = await this.modalController.create({
      component: TaskModalComponent,
      componentProps: {
        mode: task ? 'edit' : 'add',
        task: task
      }
    });
    await modal.present();
  }

  async handleEdit(task: Task) {
    await this.popoverController.dismiss();
    const alert = await this.alertController.create({
      header: 'Bearbeiten',
      message: `Möchten Sie die Aufgabe "${task.title}" bearbeiten?`,
      buttons: [
        {
          text: 'Abbrechen',
          role: 'cancel'
        },
        {
          text: 'Bearbeiten',
          handler: () => {
            this.openModal(task);
          }
        }
      ]
    });
    await alert.present();
  }

  async handleDelete(task: Task) {
    await this.popoverController.dismiss();
    const alert = await this.alertController.create({
      header: 'Löschen',
      message: `Möchten Sie die Aufgabe "${task.title}" wirklich löschen?`,
      buttons: [
        {
          text: 'Abbrechen',
          role: 'cancel'
        },
        {
          text: 'Löschen',
          role: 'destructive',
          handler: async () => {
            await this.taskService.deleteTask(task.id);
          }
        }
      ]
    });
    await alert.present();
  }

  async handleMoveTo(task: Task, status: 'todo' | 'delegieren') {
    await this.popoverController.dismiss();
    const statusLabel = status === 'todo' ? 'Todo' : 'Delegieren';
    const alert = await this.alertController.create({
      header: `In ${statusLabel} verschieben`,
      message: `Möchten Sie die Aufgabe "${task.title}" nach ${statusLabel} verschieben?`,
      inputs: status === 'delegieren' ? [
        {
          name: 'delegateTo',
          type: 'text',
          placeholder: 'Delegieren an (Name)',
          value: task.delegateTo || ''
        }
      ] : [],
      buttons: [
        {
          text: 'Abbrechen',
          role: 'cancel'
        },
        {
          text: 'Verschieben',
          handler: async (data) => {
            const updatedTask = {
              ...task,
              status,
              delegateTo: status === 'delegieren' ? data?.delegateTo : undefined
            };
            await this.taskService.updateTask(updatedTask);
          }
        }
      ]
    });
    await alert.present();
  }
}
