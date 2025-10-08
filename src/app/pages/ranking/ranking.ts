import { Component, OnInit } from '@angular/core';
import { SupabaseService } from '../../services/supabase/supabase-service';
import { ChatDatePipe } from '../../pipes/chat-date-pipe';
import { GameBase } from '../../models/games/GameBase';
import { ButtonHoverDirective } from '../../directives/ranking/button-hover';
import { NotAvailable } from "../../directives/shared/not-available/not-available";


@Component({
    selector: 'app-ranking',
    imports: [ChatDatePipe, ButtonHoverDirective],
    templateUrl: './ranking.html',
    styleUrl: './ranking.css'
})
export class Ranking implements OnInit {
    games: GameBase[] = [];
    filteredGames: GameBase[] = [];
    paginatedGames: GameBase[] = [];

    selectedGameId: number | null = null;
    currentPage = 1;
    itemsPerPage = 10;
 
    sortField: keyof GameBase | 'time_played' | 'mistakes' | 'correct_streak' | 'time_accumulated' | 'attempts_left' | null = 'score';
    sortDirection: 'asc' | 'desc' = 'desc';

    columnLabels: Record<string, string> = {
        time_played: 'Tiempo jugado (s)',
        attempts_left: 'Intentos restantes',
        correct_streak: 'Racha correctas',
        time_accumulated: 'Tiempo total (s)',
        questions_answered: 'Preguntas respondidas',
        mistakes: 'Errores',
        played_time: 'Tiempo jugado (s)',
    };


    constructor(private supabaseService: SupabaseService) {}

    async ngOnInit() {
        await this.fetchRankings();
    }

    async fetchRankings() {
        const { data, error } = await this.supabaseService.client
            .from('game_sessions')
            .select(`
                *,
                users: user_id (username)
            `);

        if (error) {
            console.error('Error al obtener rankings:', error);
            return;
        }

        this.games = data!.map((game: any) => ({
            user_id: game.user_id,
            username: game.users?.username ?? 'Desconocido',
            game_id: game.game_id,
            score: game.score,
            created_at: game.created_at,
            extra_data: game.extra_data
        }));

        this.applyFilters();
    }

    applyFilters() {
        this.filteredGames = this.selectedGameId
        ? this.games.filter(g => g.game_id === this.selectedGameId)
        : [...this.games];

        this.sortData();
        this.paginateData();
    }

    sortData() {
        if (!this.sortField) return;

        this.filteredGames.sort((a, b) => {
            const aValue = this.getValue(a, this.sortField);
            const bValue = this.getValue(b, this.sortField);

            if (aValue < bValue) return this.sortDirection === 'asc' ? -1 : 1;
            if (aValue > bValue) return this.sortDirection === 'asc' ? 1 : -1;
            
            return 0;
        });
    }

    getValue(game: GameBase, field: any) {
        if (field in game) return (game as any)[field];
        return game.extra_data?.[field] ?? 0;
    }

    changeSort(field: any) {
        if (this.sortField === field) {
            this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
        } else {
            this.sortField = field;
            this.sortDirection = 'desc'; // Cuando cambias de campo, generalmente quieres el mejor valor primero
        }
        this.sortData();
        this.paginateData();
    }

    paginateData() {
        const start = (this.currentPage - 1) * this.itemsPerPage;
        const end = start + this.itemsPerPage;
        this.paginatedGames = this.filteredGames.slice(start, end);
    }

    nextPage() {
        if (this.currentPage * this.itemsPerPage < this.filteredGames.length) {
            this.currentPage++;
            this.paginateData();
        }
    }

    prevPage() {
        if (this.currentPage > 1) {
            this.currentPage--;
            this.paginateData();
        }
    }

    selectGame(gameId: number) {
        this.selectedGameId = gameId;
        this.currentPage = 1;
        this.applyFilters();
    }

    getExtraColumns() {
        switch (this.selectedGameId) {
            case 1: return ['time_played', 'attempts_left'];
            case 2: return []; // Solo score
            case 3: return ['correct_streak', 'time_accumulated', 'questions_answered'];
            case 4: return ['mistakes', 'played_time'];
            default: return [];
        }
    }
}