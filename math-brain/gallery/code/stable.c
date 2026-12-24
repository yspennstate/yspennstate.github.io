/* Stable allocation of a pixel grid on a torus to a set of centres.
 *   stable CENTRES.txt M L QUOTA OUT
 * M x M pixels on the torus of side L; every centre takes at most QUOTA pixels. Pixel-centre pairs are
 * matched greedily in order of increasing distance, which gives the stable matching of the discretised
 * problem. Pairs are produced in distance bands to keep the memory small.
 * OUT: M*M int32 centre labels (-1 unclaimed).
 */
#include <stdio.h>
#include <stdlib.h>
#include <math.h>

typedef struct { float d; int p, c; } pair;

static int cmp(const void *a, const void *b)
{
    const pair *x = a, *y = b;
    if (x->d < y->d) return -1;
    if (x->d > y->d) return 1;
    return x->p != y->p ? x->p - y->p : x->c - y->c;
}

int main(int argc, char **argv)
{
    if (argc != 6) return 1;
    FILE *f = fopen(argv[1], "r");
    int n = 0, cap = 1024;
    double *cx = malloc(cap * 8), *cy = malloc(cap * 8), x, y;
    while (fscanf(f, "%lf %lf", &x, &y) == 2) {
        if (n == cap) { cap *= 2; cx = realloc(cx, cap * 8); cy = realloc(cy, cap * 8); }
        cx[n] = x; cy[n] = y; n++;
    }
    fclose(f);
    int M = atoi(argv[2]);
    double L = atof(argv[3]), h = L / M;
    long quota = atol(argv[4]);
    int *lab = malloc(sizeof(int) * (size_t)M * M);
    for (long i = 0; i < (long)M * M; i++) lab[i] = -1;
    long *have = calloc(n, sizeof(long));
    size_t pcap = 1 << 22;
    pair *pr = malloc(pcap * sizeof(pair));
    double r0 = 0, dr = 0.25;
    long target = quota * n;
    if (target > (long)M * M) target = (long)M * M;
    long done = 0;
    while (done < target && r0 < L * 0.72) {
        double r1 = r0 + dr;
        size_t m = 0;
        for (int c = 0; c < n; c++) {
            if (have[c] >= quota) continue;
            int i0 = (int)floor((cx[c] - r1) / h) - 1, i1 = (int)ceil((cx[c] + r1) / h) + 1;
            if (i1 - i0 >= M) { i0 = 0; i1 = M - 1; }
            for (int i = i0; i <= i1; i++) {
                double px = (i + 0.5) * h - cx[c];
                px -= L * rint(px / L);
                if (fabs(px) >= r1) continue;
                double half = sqrt(r1 * r1 - px * px);
                int j0 = (int)floor((cy[c] - half) / h) - 1, j1 = (int)ceil((cy[c] + half) / h) + 1;
                if (j1 - j0 >= M) { j0 = 0; j1 = M - 1; }
                int ii = ((i % M) + M) % M;
                for (int j = j0; j <= j1; j++) {
                    int jj = ((j % M) + M) % M;
                    long p = (long)ii * M + jj;
                    if (lab[p] >= 0) continue;
                    double py = (j + 0.5) * h - cy[c];
                    py -= L * rint(py / L);
                    float d = (float)sqrt(px * px + py * py);
                    if (d < (float)r0 || d >= (float)r1) continue;
                    if (m == pcap) { pcap *= 2; pr = realloc(pr, pcap * sizeof(pair)); }
                    pr[m].d = d; pr[m].p = (int)p; pr[m].c = c; m++;
                }
            }
        }
        qsort(pr, m, sizeof(pair), cmp);
        for (size_t k = 0; k < m; k++) {
            if (lab[pr[k].p] < 0 && have[pr[k].c] < quota) { lab[pr[k].p] = pr[k].c; have[pr[k].c]++; done++; }
        }
        r0 = r1;
    }
    int sated = 0;
    for (int c = 0; c < n; c++) sated += have[c] >= quota;
    f = fopen(argv[5], "wb");
    fwrite(lab, sizeof(int), (size_t)M * M, f);
    fclose(f);
    printf("centres %d sated %d claimed_pixels %ld largest_radius_used %.2f\n", n, sated, done, r0);
    return 0;
}
