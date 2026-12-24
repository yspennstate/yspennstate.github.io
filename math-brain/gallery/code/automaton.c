/* Synchronisation times of one random automaton under independent uniform letters.
 *   automaton TABLE.bin N R WORDS SEED OUT
 * TABLE.bin: R arrays of N int32 targets. OUT: WORDS int32 values of tau (-1 if not synchronised in 100 N).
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
    if (argc != 7) return 1;
    int N = atoi(argv[2]), R = atoi(argv[3]), words = atoi(argv[4]);
    s = 0x9E3779B97F4A7C15ULL * (uint64_t)(atol(argv[5]) * 2 + 1);
    for (int i = 0; i < 20; i++) rnd();
    int32_t *f = malloc(sizeof(int32_t) * (size_t)N * R);
    FILE *in = fopen(argv[1], "rb");
    if (!in || fread(f, 4, (size_t)N * R, in) != (size_t)N * R) return 2;
    fclose(in);
    int32_t *cur = malloc(4 * N), *nxt = malloc(4 * N), *tau = malloc(4 * words);
    long long *mark = calloc(N, 8), stamp = 0;
    for (int w = 0; w < words; w++) {
        int size = N, t = 0;
        for (int i = 0; i < N; i++) cur[i] = i;
        while (size > 1 && t < 100 * N) {
            const int32_t *fa = f + (size_t)(rnd() >> 33) % R * N;
            int m = 0;
            stamp++;
            for (int i = 0; i < size; i++) {
                int y = fa[cur[i]];
                if (mark[y] != stamp) { mark[y] = stamp; nxt[m++] = y; }
            }
            int32_t *tmp = cur; cur = nxt; nxt = tmp;
            size = m;
            t++;
        }
        tau[w] = size == 1 ? t : -1;
    }
    FILE *out = fopen(argv[6], "wb");
    fwrite(tau, 4, words, out);
    fclose(out);
    return 0;
}
