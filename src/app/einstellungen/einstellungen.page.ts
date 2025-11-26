import { Component, OnInit } from '@angular/core';
import { TaskService } from '../services/task.service';
import { AlertController } from '@ionic/angular';

@Component({
  selector: 'app-einstellungen',
  templateUrl: './einstellungen.page.html',
  styleUrls: ['./einstellungen.page.scss'],
  standalone: false
})
export class EinstellungenPage implements OnInit {

  constructor(
    private taskService: TaskService,
    private alertController: AlertController
  ) { }

  ngOnInit() { }

  async resetStorage() {
    const alert = await this.alertController.create({
      header: 'Achtung!',
      message: 'Möchten Sie wirklich alle Daten löschen?',
      buttons: [
        {
          text: 'Abbrechen',
          role: 'cancel'
        },
        {
          text: 'Löschen',
          handler: () => {
            this.taskService.resetStorage();
          }
        }
      ]
    });

    await alert.present();
  }
}
