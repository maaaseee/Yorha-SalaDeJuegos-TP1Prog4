import { Routes } from '@angular/router';
import { guestGuard } from './guards/auth/guest-guard';
import { ChatWidget } from './components/chat-widget/chat-widget';

export const routes: Routes = [
    {
        path: '',
        loadComponent: () => import('./pages/home/home').then(m => m.Home),
        title: 'YoRHa Game Room'
    },
    {
        path: 'about-me',
        loadComponent: () => import('./pages/about-me/about-me').then(m => m.AboutMe),
        title: 'YoRHa Game Room | Sobre mí'
    },
    {
        path: 'login',
        loadComponent: () => import('./pages/auth/login/login').then(m => m.Login),
        title: 'YoRHa Game Room | Login',
        canActivate: [guestGuard]
    },
    {
        path: 'register',
        loadComponent: () => import('./pages/auth/register/register').then(m => m.Register),
        title: 'YoRHa Game Room | Register',
        canActivate: [guestGuard]
    },
    {
        path: "chat",
        component: ChatWidget
    },
    {
        path: '**',
        redirectTo: '',
        pathMatch: "full"
    }
];
