/* Abelian sandpile helpers.
 *   sandpile identity N OUT    identity of the N x N square with wired boundary, and its potential u
 *                              (stabilise e+e; u = minus the number of topplings)
 *   sandpile holes CHIPS H R OUT
 *                              CHIPS grains at the origin of Z^2, every site absorbs the first H grains
 *                              (H<0: every site starts with -H grains). One quadrant {0..R}^2 is simulated
 *                              with reflection symmetry. Writes final heights and toppling counts.
 */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdint.h>

/* stabilise h on the N x N square; odo (may be NULL) receives the toppling numbers */
static void stab(int N, int64_t *h, int64_t *odo)
{
    int W = N + 2, changed = 1;
    int lo = 1, hi = N;
    while (changed) {
        changed = 0;
        for (int i = lo; i <= hi; i++) {
            int64_t *row = h + (size_t)i * W;
            for (int j = 1; j <= N; j++) {
                int64_t v = row[j];
                if (v >= 4) {
                    int64_t k = v >> 2;
                    row[j] = v & 3;
                    row[j - 1] += k;
                    row[j + 1] += k;
                    row[j - W] += k;
                    row[j + W] += k;
                    if (odo) odo[(size_t)i * W + j] += k;
                    changed = 1;
                }
            }
        }
    }
}

static void write_square(FILE *f, const int64_t *a, int N)
{
    int W = N + 2;
    for (int i = 1; i <= N; i++) fwrite(a + (size_t)i * W + 1, sizeof(int64_t), N, f);
}

static int identity(int N, const char *out)
{
    int W = N + 2;
    size_t S = (size_t)W * W;
    int64_t *a = calloc(S, 8), *b = calloc(S, 8), *odo = calloc(S, 8);
    for (int i = 1; i <= N; i++)
        for (int j = 1; j <= N; j++) a[(size_t)i * W + j] = 6;
    stab(N, a, NULL);
    for (int i = 1; i <= N; i++)
        for (int j = 1; j <= N; j++) b[(size_t)i * W + j] = 6 - a[(size_t)i * W + j];
    stab(N, b, NULL);                       /* b is now the identity */
    for (int i = 1; i <= N; i++)
        for (int j = 1; j <= N; j++) a[(size_t)i * W + j] = 2 * b[(size_t)i * W + j];
    stab(N, a, odo);
    int bad = 0;
    for (int i = 1; i <= N; i++)
        for (int j = 1; j <= N; j++)
            if (a[(size_t)i * W + j] != b[(size_t)i * W + j]) bad++;
    FILE *f = fopen(out, "wb");
    write_square(f, b, N);
    for (size_t s = 0; s < S; s++) odo[s] = -odo[s];
    write_square(f, odo, N);
    fclose(f);
    printf("identity N=%d check stab(e+e)=e mismatches=%d\n", N, bad);
    return bad != 0;
}

static int holes(long long chips, int H, int R, const char *out)
{
    int W = R + 2;
    size_t S = (size_t)W * W;
    int64_t *h = malloc(S * 8), *odo = calloc(S, 8);
    for (size_t s = 0; s < S; s++) h[s] = -H;
    h[0] += chips;
    int top = 1, changed = 1;               /* rows/cols 0..top may be active */
    while (changed) {
        changed = 0;
        int newtop = top;
        for (int i = 0; i <= top; i++) {
            for (int j = 0; j <= top; j++) {
                size_t c = (size_t)i * W + j;
                int64_t v = h[c];
                if (v < 4) continue;
                int64_t k = v >> 2;
                h[c] = v - 4 * k;
                odo[c] += k;
                changed = 1;
                /* a neighbour on a mirror line receives from both reflected copies */
                h[c + 1] += (j == 0) ? k : k;
                h[c + W] += k;
                if (j > 0) h[c - 1] += (j == 1) ? 2 * k : k;
                if (i > 0) h[c - W] += (i == 1) ? 2 * k : k;
                if (i + 1 > newtop) newtop = i + 1;
                if (j + 1 > newtop) newtop = j + 1;
            }
        }
        top = newtop;
        if (top >= R) { fprintf(stderr, "radius R too small\n"); return 2; }
    }
    FILE *f = fopen(out, "wb");
    for (int i = 0; i <= R; i++) fwrite(h + (size_t)i * W, 8, R + 1, f);
    for (int i = 0; i <= R; i++) fwrite(odo + (size_t)i * W, 8, R + 1, f);
    fclose(f);
    printf("holes chips=%lld H=%d extent=%d\n", chips, H, top);
    return 0;
}

int main(int argc, char **argv)
{
    if (argc == 4 && !strcmp(argv[1], "identity")) return identity(atoi(argv[2]), argv[3]);
    if (argc == 6 && !strcmp(argv[1], "holes"))
        return holes(atoll(argv[2]), atoi(argv[3]), atoi(argv[4]), argv[5]);
    fprintf(stderr, "usage\n");
    return 1;
}
