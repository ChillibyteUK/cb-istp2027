import { __ } from '@wordpress/i18n';
import { useBlockProps, MediaUpload, MediaUploadCheck } from '@wordpress/block-editor';
import { TextControl, TabPanel, Button } from '@wordpress/components';
import EditorBlockShell from '../../_shared/EditorBlockShell';
import RepeaterField from '../../_shared/RepeaterField';

const EVENT_FIELDS = [
	{ name: 'start', endName: 'end', label: __( 'Time', 'cb-istp2027' ), type: 'timerange' },
	{ name: 'title', label: __( 'Title', 'cb-istp2027' ), type: 'text' },
	{ name: 'summary', label: __( 'Short description (shown under the title)', 'cb-istp2027' ), type: 'textarea' },
	{ name: 'details', label: __( 'Details (shown when the event is opened; a blank line starts a new paragraph)', 'cb-istp2027' ), type: 'textarea' },
	{ name: 'people', label: __( 'People at this event', 'cb-istp2027' ), type: 'posts', postType: 'person' },
];
const EMPTY_EVENT = { start: '', end: '', title: '', summary: '', details: '', people: [] };

export default function Edit( { attributes, setAttributes, clientId } ) {
	const { days, pdf, pdfName, pdfLabel } = attributes;
	const blockProps = useBlockProps( { className: 'container cb-istp2027-editor-block' } );

	const updateDay = ( index, patch ) => {
		const next = days.slice();
		next[ index ] = { ...next[ index ], ...patch };
		setAttributes( { days: next } );
	};

	return (
		<EditorBlockShell blockProps={ blockProps } clientId={ clientId } title="Programme" textDomain="cb-istp2027">
			<TabPanel
				tabs={ days.map( ( day, index ) => ( { name: String( index ), title: day.label || `Day ${ index + 1 }` } ) ) }
			>
				{ ( tab ) => {
					const index = Number( tab.name );
					const day = days[ index ];
					return (
						<div className="cb-istp2027-programme-day">
							<div className="cb-istp2027-editor-field-pair">
								<TextControl
									label={ __( 'Tab label', 'cb-istp2027' ) }
									value={ day.label || '' }
									onChange={ ( value ) => updateDay( index, { label: value } ) }
								/>
								<TextControl
									label={ __( 'Tab label (mobile)', 'cb-istp2027' ) }
									value={ day.shortLabel ?? ( day.label || '' ).slice( 0, 3 ) }
									onChange={ ( value ) => updateDay( index, { shortLabel: value } ) }
								/>
							</div>
							<RepeaterField
								label={ __( 'Events (in the order entered)', 'cb-istp2027' ) }
								value={ day.events }
								onChange={ ( value ) => updateDay( index, { events: value } ) }
								fields={ EVENT_FIELDS }
								emptyRow={ EMPTY_EVENT }
								layout="column"
							/>
						</div>
					);
				} }
			</TabPanel>
			<MediaUploadCheck>
				<MediaUpload
					onSelect={ ( media ) => setAttributes( { pdf: media.id, pdfName: media.filename || media.title || '' } ) }
					allowedTypes={ [ 'application/pdf' ] }
					value={ pdf }
					render={ ( { open } ) => (
						<div className="cb-istp2027-editor-field">
							<span className="cb-istp2027-editor-field__label">{ __( 'Full programme PDF (optional)', 'cb-istp2027' ) }</span>
							{ pdfName && <p>{ pdfName }</p> }
							<Button variant="secondary" onClick={ open }>
								{ pdf ? __( 'Replace', 'cb-istp2027' ) : __( 'Select', 'cb-istp2027' ) }
							</Button>
							{ pdf > 0 && (
								<Button isDestructive variant="link" onClick={ () => setAttributes( { pdf: 0, pdfName: '' } ) }>
									{ __( 'Remove', 'cb-istp2027' ) }
								</Button>
							) }
						</div>
					) }
				/>
			</MediaUploadCheck>
			<TextControl
				label={ __( 'PDF button text', 'cb-istp2027' ) }
				value={ pdfLabel }
				onChange={ ( value ) => setAttributes( { pdfLabel: value } ) }
			/>
		</EditorBlockShell>
	);
}
