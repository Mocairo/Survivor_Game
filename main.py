import sys

import pygame

from settings import BG_COLOR, FPS, SCREEN_HEIGHT, SCREEN_WIDTH, TEXT_COLOR, WINDOW_TITLE


def draw_center_text(screen: pygame.Surface, text: str, font: pygame.font.Font) -> None:
    surface = font.render(text, True, TEXT_COLOR)
    rect = surface.get_rect(center=(SCREEN_WIDTH // 2, SCREEN_HEIGHT // 2))
    screen.blit(surface, rect)


def main() -> None:
    pygame.init()
    pygame.display.set_caption(WINDOW_TITLE)

    screen = pygame.display.set_mode((SCREEN_WIDTH, SCREEN_HEIGHT))
    clock = pygame.time.Clock()
    font = pygame.font.SysFont(None, 48)

    running = True
    while running:
        dt = clock.tick(FPS) / 1000

        for event in pygame.event.get():
            if event.type == pygame.QUIT:
                running = False

        screen.fill(BG_COLOR)
        draw_center_text(screen, "Survivor Game - Window Ready", font)
        pygame.display.flip()

        _ = dt

    pygame.quit()
    sys.exit()


if __name__ == "__main__":
    main()
