import { Routes } from '@angular/router';
import { guestGuard } from './guards/auth/guest-guard';
import { authGuard } from './guards/auth/auth-guard';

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
        path: 'games',
        loadChildren: () =>
            import('./pages/games/games-module').then(m => m.GamesModule),
        title: 'YoRHa Game Room | Juegos',
        canActivate: [authGuard]
    },
    {
        path: 'ranking',
        loadComponent: () => 
            import('./pages/ranking/ranking').then(m => m.Ranking),
        title: 'YoRHa Game Room | Ranking',
    },
    {
        path: '**',
        redirectTo: '',
        pathMatch: "full"
    }
];
