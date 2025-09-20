import { Component, OnInit, signal } from '@angular/core';
import { GithubService, GitHubUser } from '../../services/github/github-service';
import { CommonModule, NgOptimizedImage } from '@angular/common';
import { SpinnerService } from '../../services/loading-service/spinner-service';

type Project = {
  id: number;
  name: string;
  description: string;
  imageUrl: string;
  url: string;
};

@Component({
  selector: 'app-about-me',
  standalone: true,
  imports: [NgOptimizedImage, CommonModule],
  templateUrl: './about-me.html',
  styleUrl: './about-me.css'
})

export class AboutMe implements OnInit {
  githubUser = signal<GitHubUser | undefined>(undefined);

  isImageLoaded = false;

  constructor(
    private githubService: GithubService,
    private spinner: SpinnerService
  ) {}

  ngOnInit(): void {
    this.spinner.start();
    this.githubService.getGitHubUser().subscribe({
      next: (user) => {
        this.githubUser.set(user);
      },
      error: (err) => {
        console.error('Error al obtener datos de GitHub:', err);
      },
      complete: () => {
        this.spinner.stop();
      }
    });
  }

  onImageLoad(): void {
    this.isImageLoaded = true;
  }

  projects: Project[] = [
    {
      id: 1,
      name: 'NeonBits | Autoservicio de hardware',
      description: 'Un autoservicio en el que podes llevar componentes y periféricos de PC.',
      imageUrl: '/imgs/NeonBits_Miniatura.png',
      url: 'https://github.com/juliancz-a/ProgIII-TP-Autoservicio'
    },
    {
      id: 2,
      name: 'Pop the Card',
      description: 'Un juego sobre descubrir palabras en un corto periodo de tiempo, usando cartas y comodines.',
      imageUrl: '/imgs/popthecard.png',
      url: 'https://github.com/juliancz-a/SP_GRUPO_5_Pygame'
    },
  ];
}


