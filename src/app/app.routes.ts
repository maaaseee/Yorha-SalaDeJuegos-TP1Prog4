import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { AboutMe } from './pages/about-me/about-me';

export const routes: Routes = [
    {
        path: '',
        component: Home
    },
    {
        path: 'about-me',
        component: AboutMe,
        title: 'YoRHa Game Room | Sobre mí'
    },
    {
        path: '**',
        redirectTo: '',
        pathMatch: "full"
    }
];
