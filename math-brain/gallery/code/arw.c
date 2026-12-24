/* Activated random walk on Z^2 with m particles released at the origin.
 *   arw M LAMBDA R SEED OUT
 * Site-wise representation: at a site holding active particles, the next instruction is "sleep" with
 * probability LAMBDA/(1+LAMBDA) (it acts only if the particle is alone) and otherwise a jump to a uniform
 * neighbour. State: -1 one sleeping particle, k >= 0 active particles. Runs until no site is active.
 * OUT: (2R+1)^2 int8 state (0 empty, 1 sleeper), then (2R+1)^2 uint64 numbers of jumps made from each site.
 */
#include <stdio.h>
#include <stdlib.h>
#include <stdint.h>

static uint64_t s;
static inline uint64_t rnd(void)
{
    s ^= s << 13; s ^= s >> 7; s ^= s << 17;
    return s;
}

int main(int argc, char **argv)
{
    if (argc != 6) return 1;
    long m = atol(argv[1]);
    double lambda = atof(argv[2]);
    int R = atoi(argv[3]), W = 2 * R + 1;
    s = 0x9E3779B97F4A7C15ULL * (uint64_t)(atol(argv[4]) * 2 + 1);
    for (int i = 0; i < 20; i++) rnd();
    size_t S = (size_t)W * W;
    int32_t *n = calloc(S, 4);
    uint64_t *odo = calloc(S, 8);
    char *visited = calloc(S, 1), *in = calloc(S, 1);
    int32_t *stack = malloc(S * 4);
    size_t top = 0;
    int32_t o = R * W + R;
    n[o] = (int32_t)m; visited[o] = 1; stack[top++] = o; in[o] = 1;
    uint32_t thr = (uint32_t)(lambda / (1 + lambda) * 4294967295.0);
    const int step[4] = {1, -1, W, -W};
    unsigned long long jumps = 0;
    while (top) {
        int32_t x = stack[--top];
        in[x] = 0;
        while (n[x] > 0) {
            uint64_t u = rnd();
            if ((uint32_t)(u >> 32) <= thr) {
                if (n[x] == 1) n[x] = -1;
                continue;
            }
            int32_t y = x + step[u & 3];
            n[x]--;
            odo[x]++;
            jumps++;
            if (n[y] == -1) n[y] = 2; else n[y]++;
            if (!visited[y]) {
                visited[y] = 1;
                int i = y / W, j = y % W;
                if (i <= 1 || j <= 1 || i >= W - 2 || j >= W - 2) { fprintf(stderr, "R too small\n"); return 2; }
            }
            if (!in[y]) { stack[top++] = y; in[y] = 1; }
        }
    }
    long sleepers = 0, vis = 0;
    FILE *f = fopen(argv[5], "wb");
    for (size_t c = 0; c < S; c++) {
        int8_t v = n[c] == -1;
        sleepers += v;
        vis += visited[c];
        if (visited[c] && !v) v = 2;           /* visited, left empty */
        fwrite(&v, 1, 1, f);
    }
    fwrite(odo, 8, S, f);
    fclose(f);
    printf("m %ld sleepers %ld visited %ld jumps %llu\n", m, sleepers, vis, jumps);
    return 0;
}
