import Link from 'next/link'
import { ArrowLeft, Shield, Star } from 'lucide-react'

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#000000] flex justify-center">
      <div className="w-full max-w-md min-h-screen bg-[#0F0F1A] relative">
        {/* 배경 효과 */}
        <div className="absolute inset-0 stars-bg opacity-20" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0F0F1A] via-[#1A1A2E]/30 to-[#0F0F1A]" />

        <div className="px-4 py-8 relative z-10">
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1A1A2E]/80 border border-[#C5A572]/20 text-[#9B9BAB] hover:text-[#F5EFE6] hover:border-[#C5A572]/40 transition-all duration-300 text-sm mb-6"
        >
          <ArrowLeft className="size-4" />
          뒤로가기
        </Link>

        {/* 헤더 */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="size-12 rounded-full bg-gradient-to-br from-[#C5A572] to-[#D4B896] flex items-center justify-center">
              <Shield className="size-6 text-[#1A1A2E]" />
            </div>
            <h1 className="text-3xl font-bold text-[#F5EFE6] font-serif-heading">개인정보처리방침</h1>
          </div>
          <div className="divider-gold" />
        </div>

        {/* 콘텐츠 카드 */}
        <div className="relative">
          <div className="absolute -inset-1 bg-gradient-to-r from-[#C5A572]/10 via-[#D4B896]/15 to-[#C5A572]/10 blur-xl rounded-3xl" />
          <div className="relative bg-[#1A1A2E] rounded-2xl border border-[#C5A572]/20 overflow-hidden">
            <div className="h-[2px] bg-gradient-to-r from-transparent via-[#C5A572] to-transparent" />
            <div className="p-6 md:p-8 space-y-8 text-[#9B9BAB]">

          <section>
            <p className="leading-relaxed">
              주식회사 비해피(이하 "회사"라 함)은 웹사이트 등의 모든 제반 서비스(이하 "서비스")를 제공하는 과정에서 귀하로부터 개인정보를 제공받아 처리합니다. 회사는 개인정보 처리 시 「개인정보보호법」 등 개인정보 처리자가 준수하여야 할 관련 법령상의 개인정보보호 규정을 준수하며, 이용자의 개인정보를 보호하고 이와 관련한 고충을 신속하고 원활하게 처리하기 위하여 다음과 같이 개인정보 처리방침을 수립·공개합니다.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-[#F5EFE6] mb-3 font-serif-heading">본 개인정보 처리방침의 적용 범위</h2>
            <p className="mb-2 leading-relaxed">회사는 다양한 서비스를 제공, 운영하며 각 서비스는 별개의 개인정보 처리방침이 적용될 수 있음에 유의하십시오.</p>
            <p className="leading-relaxed">본 서비스에 링크되어 있는 다른 회사의 웹페이지에서 처리하는 개인정보는 본 개인정보처리방침이 적용되지 않습니다.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-[#F5EFE6] mb-3 font-serif-heading">목차</h2>
            <ol className="list-decimal list-inside space-y-1 ml-4 text-[#D4B896]">
              <li>수집하는 개인정보 항목 및 수집방법</li>
              <li>개인정보의 처리목적</li>
              <li>개인정보의 제3자 제공</li>
              <li>개인정보의 보유 기간</li>
              <li>개인정보 파기절차 및 방법</li>
              <li>개인정보의 처리 위탁</li>
              <li>이용자 및 법정대리인의 권리와 그 행사방법</li>
              <li>개인정보의 기술적/관리적 보호 대책</li>
              <li>개인정보 자동 수집 장치의 설치/운영 및 거부에 관한 사항</li>
              <li>개인정보 보호책임자의 연락처</li>
              <li>개인정보 처리방침의 명시와 개정</li>
            </ol>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-[#F5EFE6] mb-3 font-serif-heading">1. 수집하는 개인정보 항목 및 수집방법</h2>
            <p className="mb-4 leading-relaxed">
              회사는 "럭키베리"의 안정적인 서비스 제공 및 운영을 위하여 다음의 목적별로 필요한 시점에 개인정보를 수집하고 있습니다. 수집 및 이용목적에 필요한 최소한의 개인정보는 '필수 항목', 그 외의 개인정보는 '선택 항목'으로 구분되며, '선택 항목'에 해당하는 개인정보는 동의하지 않는 경우에도 서비스 이용에 제한이 없습니다.
            </p>

            <h3 className="text-lg font-semibold text-[#D4B896] mb-2 mt-4">1) 서비스 운영</h3>
            <ul className="list-disc list-inside space-y-1 ml-4 mb-4">
              <li><span className="text-[#F5EFE6]">개인정보 항목:</span> (필수) 닉네임, 이메일, 카카오 ID, 프로필 이미지, (선택) 생년월일, 성별</li>
              <li>카카오 ID는 귀하가 ㈜카카오에 회원가입함에 따라 생성된 이용자 식별코드로, 이 정보에 대한 개인정보 보호 책임은 ㈜카카오에 있습니다.</li>
              <li>서비스 제공 과정에서 약관 및 개인정보 처리 등에 관한 동의 이력, 서비스 이용 기록(이용자식별자, 방문 일시(접속기록), IP주소, 부정 이용 기록(제재 정보), 서비스 이용 내역) 및 디바이스 정보(OS 정보, 기종 및 모델명, 사용 언어 등), 쿠키가 생성, 수집될 수 있습니다.</li>
            </ul>

            <h3 className="text-lg font-semibold text-[#D4B896] mb-2 mt-4">2) AI 운세 서비스 운영</h3>
            <ul className="list-disc list-inside space-y-1 ml-4 mb-4">
              <li><span className="text-[#F5EFE6]">개인정보 항목:</span> (필수) 닉네임, 생년월일, 성별, 태어난 시간</li>
              <li>AI 서비스 제공 과정에서 디바이스 정보(OS 정보, 기종 및 모델명, 국가코드 및 사용언어), 운세 분석 요청 내역이 수집될 수 있습니다.</li>
            </ul>

            <h3 className="text-lg font-semibold text-[#D4B896] mb-2 mt-4">3) 고객지원 서비스</h3>
            <ul className="list-disc list-inside space-y-1 ml-4 mb-4">
              <li><span className="text-[#F5EFE6]">개인정보 항목:</span> (필수) 이름, 닉네임, 이메일 주소, 문의 내용</li>
              <li>고객지원 서비스 제공 과정에서 디바이스 정보(OS정보, 기종 및 모델명, 국가코드 및 사용 언어, 네트워크 종류), 사용 언어가 생성, 수집될 수 있습니다.</li>
            </ul>

            <h3 className="text-lg font-semibold text-[#D4B896] mb-2 mt-4">4) 이벤트 등 프로모션 제공</h3>
            <ul className="list-disc list-inside space-y-1 ml-4 mb-4">
              <li><span className="text-[#F5EFE6]">개인정보 항목:</span> (선택) (필요 시) 경품 지급을 위하여 필요한 정보</li>
              <li>이벤트 등 프로모션 제공 시, 경품에 따라 제세공과금 처리를 위한 추가적인 개인정보를 요청할 수 있습니다. 이 경우 별도의 개인정보 수집 이용 동의 절차를 진행합니다.</li>
            </ul>

            <p className="mt-4 text-sm text-[#9B9BAB]">
              ※ 회사는 만 14세 미만 아동(이하 "아동")의 개인정보를 처리하지 않습니다. 만약 법정대리인이 본 서비스를 통해 해당 아동의 개인정보가 처리되고 있다고 생각되는 경우 개인정보보호 담당자에게 이메일로 연락 주십시오. 회사는 지체 없이 회원 탈퇴 또는 개인정보 삭제 절차를 안내할 것입니다.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-[#F5EFE6] mb-3 font-serif-heading">2. 개인정보의 처리목적</h2>
            <p className="mb-4 leading-relaxed">
              회사는 다음의 목적을 위하여 개인정보를 처리합니다. 처리하고 있는 개인정보는 다음의 목적 이외의 용도로는 이용되지 않으며, 이용 목적이 변경되는 경우에는 개인정보 보호법 등 관계 법령에 따라 별도의 동의를 받는 등 필요한 조치를 이행할 예정입니다.
            </p>
            <p className="mb-4 leading-relaxed">
              이용자의 서비스 이용 과정에서 생성된 데이터(운세 분석 결과, 입력한 내용 등)를 포함한 비개인정보는 서비스 이용환경 분석 및 서비스 개선, 서비스 이용 경험 향상 등을 목적으로 이용될 수 있습니다.
            </p>

            <h3 className="text-lg font-semibold text-[#D4B896] mb-2 mt-4">1) 서비스 운영</h3>
            <ul className="list-disc list-inside space-y-1 ml-4 mb-4">
              <li>이용자 식별 및 서비스 이용 의사 확인</li>
              <li>부정 가입 및 이용 방지</li>
              <li>서비스 이용 환경 분석 및 서비스 개선</li>
              <li>과금 등 결제 및 요금 정산, 환불</li>
            </ul>

            <h3 className="text-lg font-semibold text-[#D4B896] mb-2 mt-4">2) AI 운세 서비스 운영</h3>
            <ul className="list-disc list-inside space-y-1 ml-4 mb-4">
              <li>이용자 식별 및 서비스 이용 의사 확인</li>
              <li>AI 운세 분석 서비스 제공 및 운영</li>
              <li>서비스 이용 환경 분석 및 서비스 개선</li>
            </ul>

            <h3 className="text-lg font-semibold text-[#D4B896] mb-2 mt-4">3) 고객지원 서비스</h3>
            <ul className="list-disc list-inside space-y-1 ml-4 mb-4">
              <li>문의 또는 불만사항 접수 및 처리, 이용자 서비스 개선</li>
              <li>서비스 장애 대응 및 안정성 확보</li>
              <li>부정 이용 방지, 계정 보호, 법률 및 회사의 이용약관 위반 행위 제한</li>
            </ul>

            <h3 className="text-lg font-semibold text-[#D4B896] mb-2 mt-4">4) 이벤트 등 프로모션 제공</h3>
            <ul className="list-disc list-inside space-y-1 ml-4 mb-4">
              <li>경품 배송, 제세공과금 처리</li>
              <li>중복 참여 및 당첨 등 부정 이용 방지</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-[#F5EFE6] mb-3 font-serif-heading">3. 개인정보의 제3자 제공</h2>
            <p className="mb-4 leading-relaxed">
              회사는 개인정보를 "2. 개인정보의 처리목적"에서 고지한 범위 내에서 사용하며, 원칙적으로 이용자의 사전 동의 없이는 동 범위를 초과하여 이용하거나 개인정보를 외부에 공개하지 않습니다. 다만, 아래의 경우에는 예외로 합니다.
            </p>

            <h3 className="text-lg font-semibold text-[#D4B896] mb-2 mt-4">1) 관련 법령에 따라 개인정보 제공의 의무가 있는 경우</h3>
            <p className="ml-4 mb-4 leading-relaxed">
              회사는 관련 법령에 따라 행정기관 또는 수사기관이 개인정보 제공을 요구한 경우, 법률에 규정된 바에 따라 영장 또는 기관장의 직인이 날인된 서면에 의한 경우 등 적법한 절차에 따라 제공합니다.
            </p>

            <h3 className="text-lg font-semibold text-[#D4B896] mb-2 mt-4">2) 이용자로부터 별도의 동의를 받은 경우</h3>
            <p className="ml-4 mb-4 leading-relaxed">
              회사는 보다 나은 서비스 제공을 위하여 회사와 특수관계에 있는 회사에게 귀하의 개인정보를 제공/공유할 수 있습니다. 다만, 이 경우 사전에 귀하께 제공/공유 받는 자, 제공/공유되는 개인정보 항목, 제공/공유 사유 및 기간, 제공/공유된 정보에 대한 보호조치 등에 대한 사항을 고지하고 별도로 동의 받는 절차를 거치게 되며, 귀하께서 동의하지 않는 경우에는 제공/공유하지 않습니다.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-[#F5EFE6] mb-3 font-serif-heading">4. 개인정보의 보유 기간</h2>
            <p className="mb-4 leading-relaxed">
              이용자의 개인정보는 원칙적으로 개인정보의 수집 및 이용 목적이 달성되면 지체 없이 파기 또는 분리보관 합니다. 개인정보의 수집 및 이용 목적 달성의 예시는 다음과 같습니다.
            </p>
            <ul className="list-disc list-inside space-y-1 ml-4 mb-4">
              <li>이용자가 회원 탈퇴 또는 개인정보 삭제를 요청한 경우</li>
              <li>회사가 서비스 제공을 종료하는 경우</li>
              <li>이용자의 문의 또는 불만사항에 대한 처리가 완료된 경우</li>
              <li>이벤트 등 프로모션 제공에 따른 필요 절차(경품 지급, 제세공과금 처리 등)가 완료된 경우</li>
            </ul>
            <p className="mb-4 leading-relaxed">
              단, 다음의 사유에 한하여 일정기간 동안 해당 정보를 다른 정보와 분리하여 저장, 관리하며 아래에 명시된 기간 이후에 지체 없이 파기 또는 분리보관 합니다.
            </p>

            <h3 className="text-lg font-semibold text-[#D4B896] mb-2 mt-4">1) 탈퇴 철회 지원 및 이용자 불만×분쟁해결</h3>
            <p className="ml-4 mb-4 leading-relaxed">회원탈퇴를 요청하는 경우, 서비스 운영 등을 위하여 수집한 개인정보는 요청일자로부터 15일간 보관 후 파기 또는 분리보관 합니다.</p>

            <h3 className="text-lg font-semibold text-[#D4B896] mb-2 mt-4">2) 부정 가입 및 이용 방지</h3>
            <p className="ml-4 mb-4 leading-relaxed">서비스 이용 중 발생한 부정 이용 기록은 발생일자로부터 1년간 보관 후 파기 또는 분리보관 합니다.</p>

            <h3 className="text-lg font-semibold text-[#D4B896] mb-2 mt-4">3) 이벤트 개최 등 부가 서비스 제공</h3>
            <p className="ml-4 mb-4 leading-relaxed">이벤트 개최 등을 위하여 수집한 개인정보는 이벤트의 종류 등에 따라 보관 기간이 상이할 수 있어 각 이벤트 페이지에 기재된 보관 기간에 따릅니다. 회사는 일반적으로 이벤트 종료(프로모션 기간 종료, 경품 등의 지급 완료, (해당 시) 제세공과금 처리의 완료) 시점으로부터 6개월간 보관 후 파기 또는 분리보관 합니다.</p>

            <p className="mt-4 mb-4 leading-relaxed">이 외에 관계법령의 규정에 의하여 수집 및 이용목적 달성 후에도 보존할 필요가 있는 경우 회사는 아래와 같이 관계법령에서 정한 일정한 기간 동안 이용자의 정보를 보관합니다.</p>

            <div className="overflow-x-auto mt-4">
              <table className="min-w-full border border-[#C5A572]/30 text-sm">
                <thead className="bg-[#0F0F1A]">
                  <tr>
                    <th className="border border-[#C5A572]/30 px-4 py-2 text-left text-[#D4B896]">구분</th>
                    <th className="border border-[#C5A572]/30 px-4 py-2 text-left text-[#D4B896]">개인정보 항목</th>
                    <th className="border border-[#C5A572]/30 px-4 py-2 text-left text-[#D4B896]">보존 근거</th>
                    <th className="border border-[#C5A572]/30 px-4 py-2 text-left text-[#D4B896]">보존 기간</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-[#C5A572]/30 px-4 py-2">컴퓨터 통신, 인터넷 로그 기록자료, 접속지 추적자료</td>
                    <td className="border border-[#C5A572]/30 px-4 py-2">접속일시, IP주소</td>
                    <td className="border border-[#C5A572]/30 px-4 py-2">통신비밀보호법(제15조의2)</td>
                    <td className="border border-[#C5A572]/30 px-4 py-2">3개월</td>
                  </tr>
                  <tr>
                    <td className="border border-[#C5A572]/30 px-4 py-2">소비자의 불만 또는 분쟁처리에 관한 기록</td>
                    <td className="border border-[#C5A572]/30 px-4 py-2">고객지원 서비스를 위하여 직접 또는 자동 수집한 정보 일체</td>
                    <td className="border border-[#C5A572]/30 px-4 py-2">전자상거래 등에서의 소비자 보호에 관한 법률(제6조)</td>
                    <td className="border border-[#C5A572]/30 px-4 py-2">3년</td>
                  </tr>
                  <tr>
                    <td className="border border-[#C5A572]/30 px-4 py-2">계약 또는 청약철회 등에 관한 기록</td>
                    <td className="border border-[#C5A572]/30 px-4 py-2">계약 또는 청약철회 등을 위한 고객지원 과정에서 수집하는 문의내용 등</td>
                    <td className="border border-[#C5A572]/30 px-4 py-2">전자상거래 등에서의 소비자 보호에 관한 법률(제6조)</td>
                    <td className="border border-[#C5A572]/30 px-4 py-2">5년</td>
                  </tr>
                  <tr>
                    <td className="border border-[#C5A572]/30 px-4 py-2">대금결제 및 재화 등의 공급에 관한 기록</td>
                    <td className="border border-[#C5A572]/30 px-4 py-2">(해당 시) 구매내역(구매일시, 아이템명, 주문번호, 금액), 서비스 이용 내역</td>
                    <td className="border border-[#C5A572]/30 px-4 py-2">전자상거래 등에서의 소비자 보호에 관한 법률(제6조)</td>
                    <td className="border border-[#C5A572]/30 px-4 py-2">5년</td>
                  </tr>
                  <tr>
                    <td className="border border-[#C5A572]/30 px-4 py-2">세법이 규정하는 처리에 관한 기록</td>
                    <td className="border border-[#C5A572]/30 px-4 py-2">(필요 시) 경품 지급을 위하여 필요한 정보</td>
                    <td className="border border-[#C5A572]/30 px-4 py-2">국세기본법(제85조의3), 법인세법(제116조), 소득세법(제160조의2)</td>
                    <td className="border border-[#C5A572]/30 px-4 py-2">5년</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-[#F5EFE6] mb-3 font-serif-heading">5. 개인정보 파기절차 및 방법</h2>
            <p className="mb-4 leading-relaxed">
              회사는 원칙적으로 '4. 개인정보의 보유 기간'에 명시된 보유 기간이 경과되는 경우 지체없이 개인정보를 파기 또는 분리보관 합니다. 단, 법령에 특별한 규정이 있는 경우 관련 법령에 따라 일정기간 동안 보관 후 파기됩니다. 개인정보 파기에 대한 상세한 절차 및 방법은 다음과 같습니다.
            </p>

            <h3 className="text-lg font-semibold text-[#D4B896] mb-2 mt-4">1) 파기 절차</h3>
            <p className="ml-4 mb-4 leading-relaxed">개인정보의 파기 요건이 발생한 경우 회사는 내부 방침에 따라 개인정보를 파기합니다.</p>

            <h3 className="text-lg font-semibold text-[#D4B896] mb-2 mt-4">2) 파기 방법</h3>
            <p className="ml-4 mb-4 leading-relaxed">전자적 파일 형태로 기록 및 저장된 개인정보는 기록을 재생할 수 없도록 파기하며, 종이 문서에 기록 및 저장된 개인정보는 분쇄기로 분쇄하거나 소각하여 파기합니다.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-[#F5EFE6] mb-3 font-serif-heading">6. 개인정보의 처리 위탁</h2>
            <p className="mb-4 leading-relaxed">
              회사는 원활한 서비스 및 고객 지원 서비스 제공 등을 위하여 다음과 같이 개인정보의 처리를 외부 전문업체에 위탁, 운영하고 있으며, 해당 수탁업체에 대하여 개인정보의 안전한 관리를 위한 사항을 규정하고 있습니다. 이 중, 일부 위탁 업무는 관련 개인정보를 국외로 이전하여 처리됩니다. 만약 개인정보 처리 위탁 내역에 대한 변경사항이 발생할 경우, 사전에 관련 내용을 안내 드리겠습니다.
            </p>

            <h3 className="text-lg font-semibold text-[#D4B896] mb-2 mt-4">1) 개인정보 처리 위탁 내역(국내)</h3>
            <div className="overflow-x-auto mt-4">
              <table className="min-w-full border border-[#C5A572]/30 text-sm">
                <thead className="bg-[#0F0F1A]">
                  <tr>
                    <th className="border border-[#C5A572]/30 px-4 py-2 text-left text-[#D4B896]">수탁업체</th>
                    <th className="border border-[#C5A572]/30 px-4 py-2 text-left text-[#D4B896]">위탁업무 내용</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-[#C5A572]/30 px-4 py-2">주식회사 카카오</td>
                    <td className="border border-[#C5A572]/30 px-4 py-2">카카오 로그인 서비스 제공, 카카오톡 알림톡 발송</td>
                  </tr>
                  <tr>
                    <td className="border border-[#C5A572]/30 px-4 py-2">토스페이먼츠</td>
                    <td className="border border-[#C5A572]/30 px-4 py-2">서비스 운영에 필요한 결제 처리</td>
                  </tr>
                  <tr>
                    <td className="border border-[#C5A572]/30 px-4 py-2">주식회사 케이티알파</td>
                    <td className="border border-[#C5A572]/30 px-4 py-2">기프티쇼 발송과 고객센터에서의 조회, 재전송 관련 업무 일체</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-sm text-[#9B9BAB]">
              ※ 회사는 이벤트 등 프로모션 제공 과정에서 경품 지급 목적의 배송 업무를 처리 위탁할 수 있습니다. 이 경우 별도의 안내 및 동의 절차를 통해 개인정보 처리 및 위탁 관련 사항을 고지합니다.
            </p>

            <h3 className="text-lg font-semibold text-[#D4B896] mb-2 mt-4">2) 개인정보 처리 위탁 내역(국외이전)</h3>
            <div className="overflow-x-auto mt-4">
              <table className="min-w-full border border-[#C5A572]/30 text-sm">
                <thead className="bg-[#0F0F1A]">
                  <tr>
                    <th className="border border-[#C5A572]/30 px-4 py-2 text-left text-[#D4B896]">수탁업체</th>
                    <th className="border border-[#C5A572]/30 px-4 py-2 text-left text-[#D4B896]">위탁업무 내용</th>
                    <th className="border border-[#C5A572]/30 px-4 py-2 text-left text-[#D4B896]">이전되는 국가</th>
                    <th className="border border-[#C5A572]/30 px-4 py-2 text-left text-[#D4B896]">개인정보 항목</th>
                    <th className="border border-[#C5A572]/30 px-4 py-2 text-left text-[#D4B896]">이용 기간</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-[#C5A572]/30 px-4 py-2">Supabase Inc.</td>
                    <td className="border border-[#C5A572]/30 px-4 py-2">클라우드 데이터베이스 운영 및 관리</td>
                    <td className="border border-[#C5A572]/30 px-4 py-2">미국</td>
                    <td className="border border-[#C5A572]/30 px-4 py-2">본 개인정보 처리방침의 "수집하는 개인정보의 항목 및 수집방법"에 명시된 개인정보 항목 일체</td>
                    <td className="border border-[#C5A572]/30 px-4 py-2">회원탈퇴 시 혹은 위탁 계약 종료 시까지</td>
                  </tr>
                  <tr>
                    <td className="border border-[#C5A572]/30 px-4 py-2">Railway Corporation</td>
                    <td className="border border-[#C5A572]/30 px-4 py-2">백엔드 서버 호스팅 및 AI 운세 분석 서비스 제공</td>
                    <td className="border border-[#C5A572]/30 px-4 py-2">미국</td>
                    <td className="border border-[#C5A572]/30 px-4 py-2">서비스 이용 기록(접속 로그, IP주소), 운세 분석 요청 내역</td>
                    <td className="border border-[#C5A572]/30 px-4 py-2">회원탈퇴 시 혹은 위탁 계약 종료 시까지</td>
                  </tr>
                  <tr>
                    <td className="border border-[#C5A572]/30 px-4 py-2">OpenAI (GPT API)</td>
                    <td className="border border-[#C5A572]/30 px-4 py-2">AI 운세 분석 서비스 제공</td>
                    <td className="border border-[#C5A572]/30 px-4 py-2">미국</td>
                    <td className="border border-[#C5A572]/30 px-4 py-2">생년월일, 성별, 태어난 시간, 운세 분석 요청 내용</td>
                    <td className="border border-[#C5A572]/30 px-4 py-2">서비스 이용 시점에 한하여 처리 (저장하지 않음)</td>
                  </tr>
                  <tr>
                    <td className="border border-[#C5A572]/30 px-4 py-2">Anthropic (Claude API)</td>
                    <td className="border border-[#C5A572]/30 px-4 py-2">AI 운세 분석 서비스 제공</td>
                    <td className="border border-[#C5A572]/30 px-4 py-2">미국</td>
                    <td className="border border-[#C5A572]/30 px-4 py-2">생년월일, 성별, 태어난 시간, 운세 분석 요청 내용</td>
                    <td className="border border-[#C5A572]/30 px-4 py-2">서비스 이용 시점에 한하여 처리 (저장하지 않음)</td>
                  </tr>
                  <tr>
                    <td className="border border-[#C5A572]/30 px-4 py-2">Vercel Inc.</td>
                    <td className="border border-[#C5A572]/30 px-4 py-2">웹 호스팅 서비스 제공</td>
                    <td className="border border-[#C5A572]/30 px-4 py-2">미국</td>
                    <td className="border border-[#C5A572]/30 px-4 py-2">서비스 이용 기록(접속 로그, IP주소)</td>
                    <td className="border border-[#C5A572]/30 px-4 py-2">회원탈퇴 시 혹은 위탁 계약 종료 시까지</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <h3 className="text-lg font-semibold text-[#D4B896] mb-2 mt-4">3) 개인정보 처리 위탁에 따른 관리, 규정사항</h3>
            <ul className="list-disc list-inside space-y-1 ml-4 mb-4">
              <li>위탁업무의 목적 및 범위</li>
              <li>위탁업무 수행 목적 외 개인정보의 처리 금지에 관한 사항</li>
              <li>개인정보에 대한 접근 제한 등 기술적·관리적 안전성 확보 조치에 관한 사항</li>
              <li>재위탁 제한에 관한 사항</li>
              <li>위탁업무와 관련하여 보유하고 있는 개인정보의 관리 현황 점검 등 회사의 감독 의무에 관한 사항</li>
              <li>상기 조항에 대한 수탁업체의 준수 의무 위반으로 인한 손해배상 등 책임에 관한 사항 등</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-[#F5EFE6] mb-3 font-serif-heading">7. 이용자 및 법정대리인의 권리와 그 행사방법</h2>
            <ol className="list-decimal list-inside space-y-3 ml-4">
              <li className="leading-relaxed">관련 법령에서 정하는 바에 따라, 이용자는 개인정보 처리를 거부, 제한하거나 개인정보를 열람, 수정, 삭제, 이전할 권리를 보유합니다. 개인정보 관련 업무에 대해 궁금하신 점이 있으실 경우 개인정보보호 담당자에게 이메일(setmefree15@naver.com)로 연락하시기 바라며, 담당자는 합리적인 방법을 통해 본인 여부를 확인할 것입니다. 회사는 개인정보 보호 관련 법령에 따라 이용자의 권리 행사에 성실히 응할 것입니다.
                <ul className="list-disc list-inside space-y-2 ml-3 md:ml-6 mt-3 text-sm">
                  <li>이용자는 웹사이트의 "마이페이지" 메뉴를 통하여 자신의 개인정보를 직접 조회하거나 수정할 수 있습니다. 또한 개인정보의 삭제를 원하는 경우 웹사이트의 "설정" 메뉴 또는 직접 이메일(setmefree15@naver.com)을 통해 정보 삭제를 요청할 수 있습니다. 단, 이메일을 통한 개인정보 삭제 요청 시, 담당자는 합리적인 방법을 통해 본인 여부를 확인할 수 있습니다.</li>
                </ul>
              </li>
              <li className="leading-relaxed">본 조 1)의 이용자의 각 권리는 이용자의 법정 대리인을 통하여 행사하실 수 있습니다. 이 경우, 법정 대리인은 이용자의 모든 권리를 가집니다.</li>
              <li className="leading-relaxed">이용자의 법정대리인이 개인정보의 열람, 정정/삭제, 처리정지를 요구하는 경우, 회사는 정당한 대리권 여부를 확인하기 위하여 위임장 등의 필요한 추가적인 증빙을 요구할 수 있습니다.</li>
              <li className="leading-relaxed">회사는 이용자 및 법정대리인의 열람 요구에 대하여 10일 이내에 해당 개인정보를 열람할 수 있도록 합니다. 단, 해당 기간 내에 열람이 불가능한 정당한 사유가 있는 경우 이를 알리고 기한을 연기할 수 있으며, 그 사유가 소멸하면 지체없이 개인정보의 열람 등을 제공합니다.</li>
              <li className="leading-relaxed">회사는 이용자 및 법정대리인의 정정·삭제 요구에 대하여 다른 법령에서 요구하는 절차 등이 있는 경우를 제외하고 해당 개인정보에 대하여 10일 이내에 정정·삭제 등의 조치 후 그 결과를 알려드립니다. 단, 다른 법령에서 해당 개인정보가 수집 대상으로 명시되어 있는 경우와 같이 삭제가 불가능한 경우 이용자 및 법정대리인에게 통지합니다.</li>
              <li className="leading-relaxed">회사는 이용자 및 법정대리인의 처리정지 요구에 대하여 법률에 특별한 규정이 있거나 법적 준수 의무가 있는 경우를 제외하고 해당 개인정보에 대하여 지체없이 처리정지 등의 조치 후 그 결과를 알려드립니다.</li>
            </ol>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-[#F5EFE6] mb-3 font-serif-heading">8. 개인정보의 기술적/관리적 보호 대책</h2>
            <p className="mb-4 leading-relaxed">
              회사는 이용자의 개인정보가 분실, 도난, 누출유출, 변조 또는 훼손되지 않도록 다음과 같은 최선의 관리적, 기술적, 물리적 보호대책을 마련, 이행하고 있습니다. 그러나 모든 정보의 완전한 보호를 보증하기에는 어려움이 있습니다. 이용자가 회사에 개인정보를 제공한다는 것은 이러한 어려움에 대하여 인지하였으며, 이에 동의하는 것을 의미합니다.
            </p>

            <h3 className="text-lg font-semibold text-[#D4B896] mb-2 mt-4">1) 관리적 보호대책</h3>
            <p className="ml-4 mb-4 leading-relaxed">내부 관리계획의 수립·시행, 정기적 직원 교육, 수탁업체에 대한 보안 준수여부 감독 등</p>

            <h3 className="text-lg font-semibold text-[#D4B896] mb-2 mt-4">2) 기술적 보호대책</h3>
            <p className="ml-4 mb-4 leading-relaxed">개인정보처리시스템에 대한 접근권한 관리, 접근통제 시스템 설치·운영, 개인정보의 암호화, 보안 프로그램의 설치·운영 등</p>

            <h3 className="text-lg font-semibold text-[#D4B896] mb-2 mt-4">3) 물리적 보호대책</h3>
            <p className="ml-4 mb-4 leading-relaxed">전산실, 자료보관실 등의 접근통제 등</p>

            <h3 className="text-lg font-semibold text-[#D4B896] mb-2 mt-4">4) 개인정보처리방침 이행 및 준수</h3>
            <p className="ml-4 mb-4 leading-relaxed">회사는 개인정보처리방침 이행사항 및 담당자의 준수여부를 확인하여 문제가 발견될 경우 즉시 수정하고 바로 잡을 수 있도록 노력하고 있습니다.</p>
            <p className="ml-4 mb-4 leading-relaxed">단, 이용자 본인의 부주의나 인터넷상의 문제로 비밀번호 등 개인정보가 유출되어 발생한 문제에 대해 회사는 일체의 책임을 지지 않습니다.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-[#F5EFE6] mb-3 font-serif-heading">9. 개인정보 자동 수집 장치의 설치/운영 및 거부에 관한 사항</h2>
            <p className="mb-4 leading-relaxed">
              회사는 이용자들에게 맞춤형 서비스 제공 및 서비스 이용 형태 분석 등을 목적으로 개인정보를 자동 수집하고 이용할 수 있습니다.
            </p>
            <p className="mb-4 leading-relaxed">
              회사는 이용자들이 회사의 서비스를 어떻게 이용하는지 분석 및 평가하고 수요를 파악하며, 서비스와 제품을 개선하고 맞춤화 하여 효율적인 서비스를 제공하기 위하여 이용자의 정보를 저장하고 수시로 불러오는 '쿠키(cookie)'를 사용합니다. 쿠키란 회사의 홈페이지를 운영하는데 이용되는 서버가 이용자의 브라우저에 보내는 아주 작은 텍스트 파일로서 이용자의 컴퓨터 하드디스크에 저장됩니다.
            </p>
            <p className="mb-4 leading-relaxed">
              이용자는 쿠키 설치에 대한 선택권을 가지고 있습니다. 따라서, 홈페이지에서 옵션을 설정함으로써 모든 쿠키를 허용하거나, 쿠키가 저장될 때마다 확인을 거치거나, 아니면 모든 쿠키의 저장을 거부할 수도 있습니다. 단, 쿠키 설치를 거부하였을 경우 홈페이지 서비스 사용에 어려움이 있을 수 있습니다.
            </p>

            <h3 className="text-lg font-semibold text-[#D4B896] mb-2 mt-4">1) 쿠키 설정 거부 방법 (Web browser)</h3>
            <ul className="list-disc list-inside space-y-1 ml-4 mb-4">
              <li><span className="text-[#F5EFE6]">Microsoft Edge에서 설정하기:</span> 오른쪽 상단의 더보기 메뉴의 [설정] - [쿠키 및 사이트 권한] - [쿠키 및 사이트 데이터 관리 및 삭제] - [사이트에서 쿠키 데이터를 저장하고 읽도록 허용]</li>
              <li><span className="text-[#F5EFE6]">Chrome에서 설정하기:</span> 오른쪽 상단의 더보기 메뉴의 [설정] - 왼쪽 상단 메뉴에 [개인정보 보호 및 보안] - [쿠키 및 기타 사이트 데이터] 선택 후 [서드 파티 쿠키 차단] 또는 [모든 쿠키 차단]</li>
            </ul>

            <h3 className="text-lg font-semibold text-[#D4B896] mb-2 mt-4">2) 쿠키 설정 거부 방법 (Mobile browser)</h3>
            <ul className="list-disc list-inside space-y-1 ml-4 mb-4">
              <li><span className="text-[#F5EFE6]">Safari에서 설정하기:</span> [설정] 메뉴에서 [Safari]를 선택 - [개인 정보 보호 및 보안]에서 '모든 쿠키 차단' 활성화 - [방문 기록 및 웹 사이트 데이터 지우기]를 선택 후, '방문 기록 및 웹 사이트 데이터 지우기'</li>
              <li><span className="text-[#F5EFE6]">Chrome에서 설정하기:</span> 왼쪽 하단의 [더보기(···)] 메뉴의 [설정]을 선택 - [사이트 설정] - [쿠키] - [서드 파티 쿠키 차단] 또는 [모든 쿠키 차단]</li>
            </ul>

            <h3 className="text-lg font-semibold text-[#D4B896] mb-2 mt-4">3) 서비스 이용 형태 분석</h3>
            <p className="ml-4 mb-4 leading-relaxed">
              회사는 이용자에게 더 나은 서비스를 제공하기 위한 목적으로 Google이 제공하는 웹 분석 서비스인 Google Analytics를 사용합니다. Google Analytics는 쿠키(Cookie)를 통해 회사의 홈페이지 이용자에 대한 행태정보를 수집하며, 단, 이용자 개인을 식별할 수 없는 비식별정보만을 수집합니다. 그럼에도 불구하고 이용자는 위 1)과 2)의 방법으로 쿠키 설정을 거부하거나, Google Analytics의 경우 브라우저 부가기능으로 쿠키 이용을 거부할 수 있습니다(https://tools.google.com/dlpage/gaoptout)
            </p>

            <h3 className="text-lg font-semibold text-[#D4B896] mb-2 mt-4">4) 온라인 맞춤형 광고</h3>
            <p className="ml-4 mb-4 leading-relaxed">
              회사는 효율적인 서비스 운영 및 수익 창출을 위해 Google AdSense를 활용하여 맞춤형 광고를 제공하고 있습니다. Google AdSense는 쿠키를 통해 이용자의 행태정보를 수집하며, 수집된 정보는 맞춤형 광고 제공을 목적으로 Google에 제공됩니다. 이용자는 위 1)과 2)의 방법으로 쿠키 설정을 거부하거나, Google 광고 설정(https://adssettings.google.com)을 통해 맞춤형 광고 수신을 거부할 수 있습니다.
            </p>
            <div className="overflow-x-auto mt-4">
              <table className="min-w-full border border-[#C5A572]/30 text-sm">
                <thead className="bg-[#0F0F1A]">
                  <tr>
                    <th className="border border-[#C5A572]/30 px-4 py-2 text-left text-[#D4B896]">제공받는 자</th>
                    <th className="border border-[#C5A572]/30 px-4 py-2 text-left text-[#D4B896]">제공 항목</th>
                    <th className="border border-[#C5A572]/30 px-4 py-2 text-left text-[#D4B896]">제공 목적</th>
                    <th className="border border-[#C5A572]/30 px-4 py-2 text-left text-[#D4B896]">보유 및 이용 기간</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-[#C5A572]/30 px-4 py-2">Google LLC (Google AdSense)</td>
                    <td className="border border-[#C5A572]/30 px-4 py-2">방문 페이지 정보, 클릭 정보, 광고 식별자, 디바이스 정보 등 행태정보</td>
                    <td className="border border-[#C5A572]/30 px-4 py-2">맞춤형 광고 제공</td>
                    <td className="border border-[#C5A572]/30 px-4 py-2">제공 동의 철회 시 또는 서비스 종료 시까지</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-[#F5EFE6] mb-3 font-serif-heading">10. 개인정보 보호책임자의 연락처</h2>
            <p className="mb-4 leading-relaxed">
              회사는 개인정보 처리에 관한 업무를 총괄해서 책임지고, 개인정보 처리와 관련한 정보주체의 불만처리 및 피해구제 등을 위하여 아래와 같이 개인정보 보호책임자를 지정하고 있습니다.
            </p>

            <h3 className="text-lg font-semibold text-[#D4B896] mb-2 mt-4">개인정보 보호책임자</h3>
            <ul className="list-disc list-inside space-y-1 ml-4 mb-4">
              <li><span className="text-[#F5EFE6]">이름:</span> 이도경</li>
              <li><span className="text-[#F5EFE6]">직책:</span> 대표</li>
              <li><span className="text-[#F5EFE6]">메일:</span> setmefree15@naver.com</li>
            </ul>

            <p className="mt-4 mb-4 leading-relaxed">
              아래의 기관은 회사와는 별개의 기관으로서, 회사의 자체적인 개인정보 불만처리, 피해구제 결과에 만족하지 못하시거나 보다 자세한 도움이 필요하신 경우에 문의하여 주시기 바랍니다.
            </p>
            <ul className="list-disc list-inside space-y-1 ml-4 mb-4">
              <li>개인정보침해신고센터 (privacy.kisa.or.kr / (국번없이) 118)</li>
              <li>개인정보 분쟁조정위원회 (www.kopico.go.kr / (국번없이) 1833-6972)</li>
              <li>대검찰청 사이버수사과 (www.spo.go.kr / (국번없이) 1301)</li>
              <li>경찰청 사이버안전국 (ecrm.cyber.go.kr / (국번없이) 182)</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-[#F5EFE6] mb-3 font-serif-heading">11. 개인정보 처리방침의 공개와 개정</h2>
            <p className="mb-4 leading-relaxed">
              회사가 본 개인정보 처리방침을 변경할 경우에는 시행일자 및 개정내용을 명시하여 시행일 7일 이전에 웹 사이트에 공지합니다. 다만, 이용자의 권리에 중대한 변경이 있을 경우에는 30일 이전에 공지합니다.
            </p>
            <p className="mb-4 leading-relaxed">
              이전의 개인정보 처리방침은 본 페이지 하단의 '개정 전 개인정보처리방침 바로가기'를 통하여 열람하실 수 있습니다.
            </p>

            <h3 className="text-lg font-semibold text-[#D4B896] mb-2 mt-4">부칙</h3>
            <p className="leading-relaxed">본 개인정보 처리방침은 2025년 11월 30일부터 시행합니다.</p>
          </section>

            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-12 pt-8 border-t border-[#C5A572]/20">
          <div className="text-center text-sm text-[#9B9BAB] space-y-2">
            <p className="font-semibold text-[#D4B896]">주식회사 비해피</p>
            <p>Company Reg. 224-88-02373</p>
            <p>CEO 이도경</p>
            <p>Network Reg. 제 2025 -충남아산-0016 호</p>
            <p>충청남도 아산시 배방읍 희망로46번길 45-11, 305호</p>
            <p>
              <a href="mailto:setmefree15@naver.com" className="hover:text-[#D4B896] underline transition-colors">E-mail setmefree15@naver.com</a>
            </p>
            <p>
              <a href="tel:070-4578-4998" className="hover:text-[#D4B896] underline transition-colors">Tel 070-4578-4998</a>
            </p>
          </div>
        </footer>

        {/* 하단 장식 */}
        <div className="mt-8 flex items-center justify-center gap-2">
          <div className="w-12 h-[1px] bg-gradient-to-r from-transparent to-[#C5A572]/30" />
          <Star className="size-3 text-[#C5A572]/30" />
          <div className="w-12 h-[1px] bg-gradient-to-l from-transparent to-[#C5A572]/30" />
        </div>
        </div>
      </div>
    </div>
  )
}
