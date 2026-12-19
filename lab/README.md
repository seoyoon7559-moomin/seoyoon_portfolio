# Landsat MSS 분류 실험

UCI 시험 분할을 그대로 사용한 독립 실험입니다. 천지 결빙 모델과 무관합니다.

[A. Srinivasan (1993), Statlog (Landsat Satellite), UCI](https://doi.org/10.24432/C55887) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). 실험에 사용한 [텍스트 미러](https://github.com/svkerr/LandSat_ML)의 sat.trn.txt와 sat.tst.txt는 각각 4,435행과 2,000행입니다. test.txt는 원래 시험 행의 순서와 값을 유지한 공백 구분 파일입니다. 클래스 6은 원자료에 없습니다. 입력 36개는 왼쪽 위부터 행 순서로 나열한 9픽셀 × 4밴드이며 마지막 열은 정답입니다.

## 재현

Python 3.12, NumPy 2.3.5, scikit-learn 1.8.0을 사용했습니다. 이 폴더에서 아래 명령을 실행합니다. UCI 원본 파일 이름이 sat.trn, sat.tst라면 인수만 바꾸면 됩니다. 재학습은 별도 폴더에 저장하세요.

```sh
python -m pip install numpy==2.3.5 scikit-learn==1.8.0
OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1 python train.py sat.trn.txt test.txt --out rerun --reference rerun/reference.json
node check.js rerun/reference.json
python test_tpo.py
```

check.js는 배포 모델로 시험 세트 전체를 추론해 혼동행렬, 정확도, Macro F1을 확인합니다. 참조 파일을 전달하면 재학습한 Python 모델의 점수와 배포 모델의 점수를 절대 오차 1e-10 이내에서 비교합니다. 환경에 따라 재학습의 부동소수점 연산이 달라질 수 있습니다. models.json의 hashes는 학습과 시험 행렬 각각을 uint8 행 우선 순서로 변환한 SHA-256입니다.

표준화는 학습 자료에만 맞췄습니다. 고정 분할에서 로지스틱 회귀와 은닉층 1개인 MLP를 각각 두 입력 범위로 한 번씩 학습했습니다. 시험 자료로 하이퍼파라미터를 조정하지 않았습니다. 3×3 MLP는 400회 한도에 도달해 수렴 경고가 발생했습니다. 자료에 원래 위치가 없어 공간적으로 독립된 평가라는 보장은 없습니다.

## 별도 도구 · T.P.O 멀티라벨 평가

원래 T.P.O 실험을 재실행한 결과는 포함하지 않습니다. 정답과 점수 CSV 모두 첫 행을 아래와 같이 지정합니다.

```csv
id,business,wedding,date,sport,comfort
```

각 표본에 동일한 고유 ID를 부여하고 원본 코드의 클래스 순서를 대조해 열을 맞춥니다. 정답에는 0 또는 1, 점수에는 각 라벨의 연속 출력값을 넣습니다. 모델마다 같은 시험 표본을 사용합니다. argmax, 임계값 적용 또는 배치별 평균을 거치지 않습니다.

```sh
python evaluate_tpo.py truth.csv scores.csv
```

라벨별 AP를 전체 시험 표본에 걸쳐 계산한 뒤 산술평균합니다. test_tpo.py의 소형 예제는 계산 검증만을 위한 것입니다.
